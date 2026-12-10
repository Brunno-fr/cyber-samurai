(() => {
 const front=document.querySelector('.technical-front'), guide=front?.querySelector('.painted-join-guide');
 const layer=front?.querySelector('.painted-join'), output=front?.querySelector('canvas');
 const first=document.querySelector('.lake-scene svg'), last=document.querySelector('.cinematic .scene-image');
 if(!front||!guide||!layer||!output||!first||!last)return;
 const ctx=output.getContext('2d');
 if(!ctx)return;
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
 const blend=x=>(x=clamp(x,0,1),x*x*(3-2*x));
 let frame=0,geometry='';
 function compose(){
  frame=0;
  const f=front.getBoundingClientRect(),r=first.getBoundingClientRect(),b=last.getBoundingClientRect(),mat=first.getScreenCTM();
  if(!mat||!f.width||!f.height||!b.width||!guide.naturalWidth)return;
  // Borda superior segue o recorte à direita da cena da pesca; borda inferior
  // assume a largura real do Universo técnico. No celular as duas não coincidem.
  const scaleA=mat.a, xa=mat.e-f.left;
  const scaleB=b.width/1672, xb=b.left-f.left;
  const pre=Math.round(clamp(f.width*.052,26,62));
  const post=Math.round(clamp(scaleB*80,15,92));
  const yA=clamp((r.bottom-mat.f)/scaleA-681,44,260), start=Math.max(0,yA-pre/scaleA);
  const s=guide.naturalWidth/1672;
  const signature=[f.width,f.height,scaleA,xa,scaleB,xb,yA].map(x=>x.toFixed(3)).join(':');
  if(signature===geometry)return;geometry=signature;
  front.style.setProperty('--join-pre',pre+'px');
  front.style.setProperty('--join-post',post+'px');
  const d=Math.min(devicePixelRatio||1,1.65,(f.width>1920?2560:1920)/f.width);
  const box=layer.getBoundingClientRect();
  const w=Math.round(box.width*d),h=Math.round(box.height*d);
  if(!w||!h)return;
  output.width=w;output.height=h;
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  for(let j=0;j<h;j++){
   const y=j/d-pre,t=clamp(y/f.height,0,1),a=blend(t);
   const left=xa+(xb-xa)*a;
   const sc=scaleA+(scaleB-scaleA)*a;
   // O trecho faltante é comprimido só na vertical. Os últimos pixels continuam
   // com a mesma escala da imagem original, para o pinheiro e as nuvens se alinharem.
   const yy=y<0?start+(y+pre)*(yA-start)/pre:
     y<f.height?yA+(849-yA)*t:849+(y-f.height)/scaleB;
   const band=clamp(s/d*(y<0?1/scaleA:y<f.height?(849-yA)/f.height:1/scaleB),.65,8);
   const sy=clamp(yy*s,0,guide.naturalHeight-band);
   ctx.drawImage(guide,0,sy,guide.naturalWidth,band,left*d,j,1672*sc*d,1);
  }
  front.setAttribute('data-join-ready','');
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(compose);}
 if('ResizeObserver' in window){
  const watch=new ResizeObserver(schedule);watch.observe(front);watch.observe(first);watch.observe(last);
 }else addEventListener('resize',schedule,{passive:true});
 document.querySelector('#cinematic')?.addEventListener('scroll',schedule,{passive:true});
 if(guide.complete)schedule();else guide.addEventListener('load',schedule,{once:true});
})();
