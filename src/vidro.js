(() => {
 const cards=[...document.querySelectorAll('.walk [data-trail-glass]')];
 if(!cards.length||!window.matchMedia||!window.requestAnimationFrame)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const transparency=matchMedia('(prefers-reduced-transparency: reduce)');
 const visible=new Set();
 const values=new WeakMap();
 let frame=0;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const disabled=()=>motion.matches||transparency.matches;
 function draw(){
  frame=0;if(disabled())return;
  const vh=innerHeight||1;
  // Agrupa leituras antes de escrever estilos; só os cartões visíveis recebem reflexo.
  const next=[];
  for(const card of visible){
   const r=card.getBoundingClientRect();
   if(!r.height||r.bottom<0||r.top>vh)continue;
   const p=clamp((vh-r.top-r.height*.39)/(vh*.87));
   const light=.32+.57*Math.pow(Math.sin(Math.PI*p),1.4);
   const row=[Math.round(12+78*p),Math.round(117+26*p),Math.round(light*100)];
   if(values.get(card)!==row.join('/'))next.push([card,row]);
  }
  for(const [card,[x,a,b]] of next){
   values.set(card,[x,a,b].join('/'));
   card.style.setProperty('--glass-x',x+'%');
   card.style.setProperty('--glass-turn',a+'deg');
   card.style.setProperty('--glass-power',(b/100).toFixed(2));
  }
 }
 function schedule(){if(!frame&&visible.size&&!disabled())frame=requestAnimationFrame(draw);}
 function preference(){
  if(disabled()){
   if(frame)cancelAnimationFrame(frame);frame=0;
   for(const card of cards){
    card.style.removeProperty('--glass-x');card.style.removeProperty('--glass-turn');card.style.removeProperty('--glass-power');values.delete(card);
   }
  }else schedule();
 }
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);
   schedule();
  },{rootMargin:'40px 0px'});
  cards.forEach(card=>observer.observe(card));
 }else cards.forEach(card=>visible.add(card));
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 motion.addEventListener?.('change',preference);transparency.addEventListener?.('change',preference);
 schedule();
})();
