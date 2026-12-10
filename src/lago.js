(() => {
 const hero=document.querySelector('.lake-intro');
 if(!hero)return;
 let inView=false;
 const update=()=>hero.toggleAttribute('data-lake-active',inView&&!document.hidden);
 if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;update();}).observe(hero.querySelector('.lake-scene'));
 }else{inView=true;update();}
 document.addEventListener('visibilitychange',update);
})();
