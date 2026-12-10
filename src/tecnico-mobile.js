(() => {
 const scene=document.querySelector('#cinematic');
 if(!scene)return;
 const mode=matchMedia('(max-width:600px) and (orientation:portrait) and (pointer:coarse)');
 let running=false,viewWidth=0;
 function fit(){
  if(!mode.matches){
   if(running){scene.scrollLeft=0;scene.removeAttribute('tabindex');scene.removeAttribute('aria-describedby');}
   running=false;return;
  }
  if(!running||viewWidth!==scene.clientWidth){
   const initial=!running;
   running=true;viewWidth=scene.clientWidth;
   scene.scrollLeft=Math.round((scene.scrollWidth-scene.clientWidth)/2);
   if(initial){scene.tabIndex=0;scene.setAttribute('aria-describedby','mobile-pan-tip');}
  }
 }
 mode.addEventListener('change',fit);
 window.addEventListener('resize',fit,{passive:true});
 scene.addEventListener('keydown',e=>{
  if(!running||e.target!==scene||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  scene.scrollBy({left:Math.round(scene.clientWidth*.28)*(e.key==='ArrowLeft'?-1:1),behavior:'instant'});
 });
 fit();
})();
