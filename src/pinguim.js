(() => {
  const box=document.querySelector('.pg-widget'), launch=document.querySelector('#pg-launch');
  if (!box || !launch) return;
  const panel=document.querySelector('#pg-chat'), close=document.querySelector('#pg-close'), log=document.querySelector('#pg-log'), form=document.querySelector('#pg-form'), input=document.querySelector('#pg-input'), mode=document.querySelector('#pg-mode');
  const submit=form.querySelector('button'), chipButtons=[...box.querySelectorAll('.pg-prompts button')];
  const replyModes={ai:'Gerada com IA',quick:'Resposta rápida',fallback:'Resposta do guia · IA indisponível',guide:'Resposta do guia'};
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const status=box.querySelector('#pg-avatar-status-text');
  let avatarTimer=0;
  const isWeb=/^https?:$/.test(location.protocol);
  const guide=globalThis.LinuGuide;
  const actions={
    projects:['Ir para Projetos','#projetos'],
    certs:['Abrir Certificados','#certificados'],
    about:['Sobre o Brunno','#sobre'],
    tech:['Ver tecnologias','#habilidades'],
    contact:['Ir para Contato','#contato'],
    github:['Ver todos no GitHub','https://github.com/Brunno-fr?tab=repositories'],
    shopRepo:['Código do Tá Barato Demais','https://github.com/Brunno-fr/ta-barato-demais'],
    arakRepo:['Arakhnex no GitHub · em desenvolvimento','https://github.com/Brunno-fr/arakhnex'],
    cs50Repo:['Exercícios do CS50x','https://github.com/Brunno-fr/CS50X'],
    dyson1Repo:['DYSONOS original no CS50x','https://github.com/Brunno-fr/CS50X/tree/main/project'],
    matrixRepo:['Trabalho acadêmico Matrix','https://github.com/Brunno-fr/matrix'],
    linkedin:['Abrir LinkedIn','https://www.linkedin.com/in/brunno-augusto-72611a300/'],
    aiRepo:['Código do YouResolve AI','https://github.com/Brunno-fr/youresolve-ai'],
    aiDemo:['Testar YouResolve AI','https://brunno-fr.github.io/youresolve-ai/'],
    dysonRepo:['Código do DYSONOS V2','https://github.com/Brunno-fr/dysonos-V2'],
    bitcoinRepo:['Abrir Bitcoin Lab','https://github.com/Brunno-fr/bitcoin-lab-educativo'],
    edx:['Verificar CS50x na edX','https://www.edx.org/'],
    pt:['Baixar PDF em português',null,'BrunnoALR-Curriculo-PT-BR.pdf'],
    en:['Baixar PDF em inglês',null,'BrunnoALR-Resume-EN.pdf']
  };
  let lastTopic=null, checkAfter=0, blockedUntil=0;
  const plug=box.querySelector('.pg-free-connector'),jack=box.querySelector('.pg-jack');
  const leads=[...box.querySelectorAll('.pg-lead')];
  const dockTime=820;
  const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
  let phase='closed', capability=false, capabilityCheck=null, sending=false, timer=0, dockFrame=0;
  function paintDock(p){
    const reach=ease((p-.12)/.48), engagement=ease((p-.60)/.19), seat=ease((p-.77)/.07);
    const x=26*reach+15*engagement-1.6*seat;
    const y=-11*reach-28*engagement+2.9*seat;
    const tip=5*reach-5*engagement;
    plug.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+') rotate('+tip.toFixed(2)+' 357 188)');
    jack.style.opacity=String(ease((p-.015)/.19));
    const bend=(1-reach)*.5+reach*(1-engagement)*1.1;
    const d='M 350 203 C '+(351+10*bend).toFixed(2)+' '+(195-7*bend).toFixed(2)+', '+(349+x*.46).toFixed(2)+' '+(186+y*.34).toFixed(2)+', '+(357+x).toFixed(2)+' '+(187+y).toFixed(2);
    leads.forEach(path=>path.setAttribute('d',d));
    if(p>=.82&&box.dataset.dock!=='seated'){
      box.dataset.dock='seated';
      launch.dispatchEvent(new CustomEvent('linu:dock-seated',{bubbles:true}));
    }
  }
  function clearDock(){
    if(dockFrame)cancelAnimationFrame(dockFrame);
    dockFrame=0;clearTimeout(timer);timer=0;delete box.dataset.dock;
    launch.removeAttribute('aria-busy');
  }
  function animateDock(){
    if(reduce.matches||!plug||!jack||!window.requestAnimationFrame){
      launch.dispatchEvent(new CustomEvent('linu:dock-seated',{bubbles:true,detail:{instant:true}}));
      reveal();return;
    }
    paintDock(0);box.dataset.dock='moving';launch.setAttribute('aria-busy','true');
    const start=performance.now();
    function step(now){
      dockFrame=0;if(phase!=='connecting')return;
      const p=Math.min(1,Math.max(0,(now-start)/dockTime));
      paintDock(p);
      if(p>=1){reveal();return;}
      dockFrame=requestAnimationFrame(step);
    }
    dockFrame=requestAnimationFrame(step);
    timer=setTimeout(reveal,dockTime+180);
  }
  function state(next){phase=next;box.dataset.state=next}
  function add(side, value, links=[], sourceMode=null) {
    const line=document.createElement('div');
    line.className='pg-msg';line.dataset.side=side;
    if(sourceMode){
      const label=document.createElement('span');
      label.className='pg-reply-source';label.dataset.source=sourceMode;
      label.textContent=replyModes[sourceMode];
      line.append(label);
    }
    line.append(document.createTextNode(value));
    for(const id of links){
      if(!Object.hasOwn(actions,id))continue;
      const [label,href,file]=actions[id];
      const source=file?document.querySelector('#curriculo [download="'+file+'"]'):null;
      if(file&&!source)continue;
      const link=document.createElement('a');link.textContent=label;link.href=source?source.href:href;
      if(file)link.download=file;
      else if(href.startsWith('#'))link.addEventListener('click',()=>shut(false));
      else{link.target='_blank';link.rel='noopener noreferrer';}
      line.append(link);
    }
    log.append(line);log.scrollTop=log.scrollHeight;
    return line;
  }
  function avatar(next){
    clearTimeout(avatarTimer);avatarTimer=0;
    box.dataset.avatar=next;
    if(status)status.textContent=next==='thinking'?'Linu está consultando a IA…':next==='speaking'?'Linu está respondendo…':'Pronto para conversar';
  }
  function say(text,links=[],sourceMode=null){
    const reply=add('bot',text,links,sourceMode);
    if(phase==='open'){
      if(reduce.matches)avatar('idle');
      else{
        avatar('speaking');
        reply.classList.add('pg-msg-arrives');
        avatarTimer=setTimeout(()=>avatar('idle'),Math.min(1360,640+text.length*3.4));
      }
    }
    return reply;
  }
  function check(){
    if(!isWeb)return Promise.resolve(false);
    if(capabilityCheck||Date.now()<checkAfter)return capabilityCheck??Promise.resolve(capability);
    checkAfter=Date.now()+30000;
    capabilityCheck=fetch('/api/pinguim',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(6500)})
      .then(r=>r.ok?r.json():null).then(data=>Boolean(data?.available)).catch(()=>false)
      .then(available=>{
        capability=available;if(!available)checkAfter=Date.now()+7000;
        if(Date.now()>=blockedUntil)mode.textContent=available?'IA do portfólio · pode errar':'Respostas rápidas · sem IA';
        return available;
      }).finally(()=>{capabilityCheck=null;});
    return capabilityCheck;
  }
  function reveal(){
    if (phase!=='connecting') return;
    clearDock();state('open');launch.setAttribute('aria-expanded','true');panel.hidden=false;
    if (!log.childElementCount)say('Oi! Sou o Linu, guia do portfólio de Brunno Augusto. Quer conhecer os projetos dele, ver os certificados ou baixar o currículo?');
    else avatar(sending?'thinking':'idle');
    close.focus({preventScroll:true});check();
  }
  function shut(returnFocus=true){
    clearDock();avatar('idle');panel.hidden=true;launch.setAttribute('aria-expanded','false');state('closed');
    if(returnFocus)launch.focus({preventScroll:true});
  }
  function local(key,sourceMode='quick'){
    if(key!=='private'&&key!=='help'&&key!=='unknown')lastTopic=key;
    say(...guide.facts[key],sourceMode);
  }
  async function send(q, shortcut=null){
    q=q.trim().slice(0,320);if(!q||sending)return;
    add('user',q);
    const routed=guide.route(q,lastTopic);
    if(shortcut&&Object.hasOwn(guide.shortcut,shortcut)){local(guide.shortcut[shortcut]);return;}
    if(!isWeb||routed.instant){local(routed.key);return;}
    if(Date.now()<blockedUntil){local(routed.key,'fallback');return;}
    sending=true;submit.disabled=true;chipButtons.forEach(el=>el.disabled=true);
    const started=performance.now();
    avatar('thinking');
    const pending=add('bot','');pending.dataset.pending='';
    const notice=document.createElement('span');notice.className='pg-pending-label';notice.textContent='Linu está consultando a IA';
    const dots=document.createElement('span');dots.className='pg-typing-dots';dots.setAttribute('aria-hidden','true');
    for(let i=0;i<3;i++)dots.append(document.createElement('i'));pending.append(notice,dots);log.scrollTop=log.scrollHeight;
    let data=null;
    try{
      if(await check()){
       const r=await fetch('/api/pinguim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,topic:lastTopic}),signal:AbortSignal.timeout(18000)});
       if(r.ok)data=await r.json();
       if(data?.mode==='ai'&&!reduce.matches){
        const rest=600-(performance.now()-started);
        if(rest>0)await new Promise(resolve=>setTimeout(resolve,rest));
       }
       if(!r.ok||data?.reason==='limit'||data?.reason==='unavailable'){
        blockedUntil=Date.now()+30000;
        mode.textContent='Respostas rápidas · IA em pausa';
       }else mode.textContent='IA do portfólio · pode errar';
      }
    }catch{blockedUntil=Date.now()+30000;mode.textContent='Respostas rápidas · IA em pausa';}
    finally{
      pending.remove();sending=false;submit.disabled=false;chipButtons.forEach(el=>el.disabled=false);
    }
    const key=guide.valid(data?.topic)?data.topic:routed.key;
    if(data?.mode==='ai'&&typeof data.text==='string'&&data.text.trim()){
      if(key!=='unknown')lastTopic=key;
      say(data.text.slice(0,720),guide.facts[key][1],'ai');
    }else local(key,data?.reason==='local'?'quick':data?.reason==='incomplete'||data?.reason==='length'?'guide':'fallback');
  }
  launch.addEventListener('click',()=>{if(phase!=='closed')return;state('connecting');animateDock();});
  reduce.addEventListener?.('change',()=>{if(reduce.matches&&phase==='connecting')reveal();});
  close.addEventListener('click',()=>shut());
  box.addEventListener('keydown',event=>{if(event.key==='Escape'&&phase!=='closed'){event.stopPropagation();shut();}});
  form.addEventListener('submit',event=>{event.preventDefault();if(sending)return;const q=input.value;if(q.trim()){input.value='';send(q);}});
  chipButtons.forEach(button=>button.addEventListener('click',()=>send(button.textContent,button.dataset.guide)));
  state('closed');avatar('idle');box.hidden=false;
})();
