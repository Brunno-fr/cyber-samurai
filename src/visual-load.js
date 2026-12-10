'use strict';
(() => {
 const assets = [...document.querySelectorAll('img[data-delayed-src]')];
 function load(img) {
   if (!img?.dataset.delayedSrc) return;
   img.loading='eager';
   img.decoding='async';
   img.src=img.dataset.delayedSrc;
   delete img.dataset.delayedSrc;
 }
 const walk = document.querySelector('[data-tree-trail]');
 const shots = [...walk.querySelectorAll('.walk-shot')];
 const map = walk.querySelector('img[data-map-art]');
 const spots = [...walk.querySelectorAll('[data-tree-stop]')];
 const projects = document.querySelector('#projetos');
 const archive = document.querySelector('#mais-projetos');
 const near = (node, distance, action) => {
   if (!node) return;
   if (!('IntersectionObserver' in window)) {action(); return;}
   const observer = new IntersectionObserver(([entry]) => {
     if (!entry.isIntersecting) return;
     observer.disconnect();
     action();
   }, {rootMargin: distance+'px 0px'});
   observer.observe(node);
 };
 const wake = (group) => {
   for(const img of group.querySelectorAll('img[data-delayed-src]')) {
     if(img.closest('details:not([open])')) continue;
     if(img.getClientRects().length) load(img);
   }
 };
 window.cyberSamuraiLoadShot = index => load(shots[index]);
 near(walk,420,()=>{load(shots[0]);load(map);});
 spots.slice(1).forEach((spot,i)=>near(spot,550,()=>load(shots[i+1])));
 near(projects,420,()=>{
   wake(projects);
   addEventListener('resize',()=>wake(projects),{passive:true});
 });
 archive?.addEventListener('toggle',()=>{if(archive.open)wake(archive);});
 if(!('IntersectionObserver' in window)) assets.forEach(load);
})();
