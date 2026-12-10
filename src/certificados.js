(() => {
  const viewer = document.querySelector('#cert-viewer');
  const paper = document.querySelector('#cert-paper');
  const doc = document.querySelector('#cert-doc');
  const status = document.querySelector('#cert-status');
  const closeButton = viewer.querySelector('form button');
  const zoom = document.querySelector('#cert-zoom');
  const edx = document.querySelector('#cert-edx');
  const zoomLabel = document.querySelector('#cert-zoom-label');
  const frame = document.querySelector('#cert-frame');
  const canvas = document.querySelector('#cert-frame-art');
  // O bitmap é a prancha aprovada. São desenhadas só as oito fatias da borda.
  // O miolo fica livre para o documento original, inclusive na moldura de bambu.
  const themes = [
    {name:'prata',x:[24,80,470,506],y:[112,163,432,474]},
    {name:'cobre',x:[527,573,964,1008],y:[112,161,429,474]},
    {name:'petroleo',x:[1031,1076,1470,1514],y:[112,161,430,474]},
    {name:'violeta',x:[203,253,692,733],y:[548,590,870,911]},
    {name:'laca',x:[802,852,1290,1336],y:[548,592,871,911]}
  ];
  const groups = new Map(Array.from(document.querySelectorAll('.cert-group'),(group,i)=>[group,themes[i]]));
  let art,theme;
  let ready = false;
  function paintFrame() {
    if(!viewer.open || !ready || !theme || !frame.clientWidth || !frame.clientHeight) return;
    const w=frame.clientWidth,h=frame.clientHeight,style=getComputedStyle(frame);
    const left=parseFloat(style.paddingLeft),right=parseFloat(style.paddingRight);
    const top=parseFloat(style.paddingTop),bottom=parseFloat(style.paddingBottom);
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const pixels=values=>values.map(v=>Math.round(v*dpr));
    const dx=pixels([0,left,w-right,w]),dy=pixels([0,top,h-bottom,h]);
    canvas.width=dx[3];
    canvas.height=dy[3];
    const ctx=canvas.getContext('2d');
    if(!ctx) return;
    ctx.imageSmoothingQuality='high';
    for(let row=0;row<3;row++) for(let col=0;col<3;col++) {
      if(row===1&&col===1) continue;
      const sw=theme.x[col+1]-theme.x[col],sh=theme.y[row+1]-theme.y[row];
      const dw=dx[col+1]-dx[col],dh=dy[row+1]-dy[row];
      if(dw>0&&dh>0) ctx.drawImage(art,theme.x[col],theme.y[row],sw,sh,dx[col],dy[row],dw,dh);
    }
    frame.dataset.painted=theme.name;
  }
  function loadFrame() {
    if(!art) {
      art = new Image();
      art.onload=()=>{ready=true;paintFrame();};
      art.src='assets/molduras-cyber-samurai.png';
    }
    paintFrame();
  }
  if('ResizeObserver' in window) new ResizeObserver(paintFrame).observe(frame);
  else window.addEventListener('resize',paintFrame);
  let active = null;
  let cycle = 0;
  let backdropDown = false;
  const setZoom = expanded => {
    paper.classList.toggle('cert-zoomed',expanded);
    paper.scrollTop = paper.scrollLeft = 0;
    zoom.setAttribute('aria-pressed',String(expanded));
    zoomLabel.textContent = expanded ? 'Reduzir' : 'Ampliar';
  };
  const reset = () => {
    ++cycle;
    const opener = active;
    active = null;
    backdropDown = false;
    doc.hidden = true;
    doc.removeAttribute('src');
    setZoom(false);
    opener?.focus({preventScroll:true});
  };
  const dismiss = () => {
    if(!viewer.open) return;
    viewer.close();
    reset();
  };
  zoom.addEventListener('click',() => setZoom(zoom.getAttribute('aria-pressed') === 'false'));
  viewer.querySelector('form').addEventListener('submit',event => {
    event.preventDefault();
    dismiss();
  });
  viewer.addEventListener('cancel',event => {
    event.preventDefault();
    dismiss();
  });
  // "close" é assíncrono. Um evento antigo não pode limpar um documento novo.
  viewer.addEventListener('close',() => {
    if(!viewer.open && active) reset();
  });
  const onBackdrop = e => {
    if(e.target !== viewer) return false;
    const r=viewer.getBoundingClientRect();
    return e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom;
  };
  viewer.addEventListener('pointerdown',event => {backdropDown = onBackdrop(event);});
  viewer.addEventListener('pointercancel',() => {backdropDown = false;});
  viewer.addEventListener('click',event => {
    if(backdropDown && onBackdrop(event)) dismiss();
    backdropDown = false;
  });
  // Contenha o gesto na janela sem modificar width/overflow do documento,
  // para não redimensionar o cenário nem reposicionar a trilha.
  const containScroll = event => {
    if(!viewer.open || !event.cancelable || event.ctrlKey || event.touches?.length > 1) return;
    const inPaper = event.target instanceof Node && paper.contains(event.target);
    const scrollable = paper.scrollHeight > paper.clientHeight || paper.scrollWidth > paper.clientWidth;
    if(!inPaper || !scrollable) event.preventDefault();
  };
  window.addEventListener('wheel',containScroll,{capture:true,passive:false});
  window.addEventListener('touchmove',containScroll,{capture:true,passive:false});
  viewer.addEventListener('keydown',event => {
    if(!paper.contains(event.target) && ['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(event.key)) event.preventDefault();
  });

  document.querySelectorAll('.cert-badge').forEach(button => button.addEventListener('click',async () => {
    if(viewer.open) return;
    active = button;
    const round = ++cycle;
    theme=groups.get(button.closest('.cert-group'))||themes[0];
    viewer.dataset.theme=theme.name;
    delete frame.dataset.painted;
    const title = button.querySelector('strong').textContent;
    const issuer = button.querySelector('.cert-issuer').textContent;
    document.querySelector('#cert-viewer-title').textContent = title;
    document.querySelector('#cert-viewer-issuer').textContent = issuer;
    edx.hidden = button.dataset.certId !== 'cs50';
    document.querySelector('#cert-privacy').hidden = button.dataset.certId !== 'estrategia';
    status.hidden = false;
    status.textContent = 'Carregando o certificado…';
    zoom.disabled = true;
    doc.hidden = true;
    setZoom(false);
    doc.alt = 'Certificado de '+title+', em nome de Brunno Augusto Lacerda Reis.';
    button.focus({preventScroll:true});
    viewer.showModal();
    loadFrame();
    viewer.scrollTop = 0;
    closeButton.focus({preventScroll:true});
    doc.src = button.dataset.certSource;
    try {
      await doc.decode();
      if(cycle !== round || !viewer.open) return;
      status.hidden = true;
      doc.hidden = false;
      zoom.disabled = false;
    } catch {
      if(cycle === round && viewer.open) status.textContent = 'Não foi possível exibir o documento.';
    }
  }));
})();
