(() => {
 const out=document.querySelector('.seam-out');
 const tree=document.querySelector('.walk[data-tree-trail]');
 const main=document.getElementById('inicio');
 if(!out||!tree||!main||!window.matchMedia)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=x=>Math.min(1,Math.max(0,x));
 const smooth=(lo,hi,x)=>{const p=clamp((x-lo)/(hi-lo));return p*p*(3-2*p);};
 let frame=0,seen=true,last=-1;
 function update(){
  frame=0;
  if(reduce.matches||!seen)return;
  const y=tree.getBoundingClientRect().top;
  const p=clamp((innerHeight*.98-y)/(innerHeight*1.12));
  const strength=smooth(0,.37,p)*(1-smooth(.49,1,p))*.91;
  const v=Math.round(strength*1000)/1000;
  if(p===last)return;last=p;
  main.style.setProperty('--passage-fog',String(v));
  main.style.setProperty('--passage-shift',(p*12-6).toFixed(2)+'%');
 }
 function schedule(){if(!reduce.matches&&seen&&!frame)frame=requestAnimationFrame(update);}
 function reset(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;last=-1;
  main.style.removeProperty('--passage-fog');main.style.removeProperty('--passage-shift');
 }
 if('IntersectionObserver'in window){
  new IntersectionObserver(([event])=>{
   seen=event.isIntersecting;
   if(seen)schedule();else reset();
  },{rootMargin:'40% 0px'}).observe(out);
 }
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 reduce.addEventListener?.('change',()=>{if(reduce.matches)reset();else schedule();});
 schedule();
})();
