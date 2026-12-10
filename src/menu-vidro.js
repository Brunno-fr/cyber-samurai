(() => {
 const nav=document.querySelector('.nav-glass');
 if(!nav)return;
 const more=nav.querySelector('.nav-more'),extra=nav.querySelector('.nav-extra');
 if(!more||!extra)return;
 const compact=matchMedia('(max-width:680px)');
 const entries=[...nav.querySelectorAll('a[href^="#"]')].map(link=>[link,document.getElementById(link.hash.slice(1))]).filter(x=>x[1]);
 let current=null,frame=0;
 function expanded(){return more.getAttribute('aria-expanded')==='true';}
 function setOpen(open,restore=false){
  more.setAttribute('aria-expanded',String(open));
  if(restore&&compact.matches)more.focus();
 }
 more.addEventListener('click',()=>setOpen(!expanded()));
 nav.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&expanded()){event.preventDefault();setOpen(false,true);}
 });
 extra.addEventListener('click',event=>{if(event.target.closest('a'))setOpen(false);});
 document.addEventListener('pointerdown',event=>{if(expanded()&&!nav.contains(event.target))setOpen(false);});
 compact.addEventListener?.('change',()=>setOpen(false));
 nav.setAttribute('data-menu-ready','');
 function update(){
  frame=0;
  const cutoff=Math.min(innerHeight*.26,155);
  let winner=entries[0]?.[0],best=-Infinity;
  for(const [link,section] of entries){
   const y=section.getBoundingClientRect().top;
   if(y<=cutoff&&y>best){winner=link;best=y;}
  }
  if(winner&&winner!==current){
   entries.forEach(([link])=>{if(link===winner)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
   current=winner;more.toggleAttribute('data-current',extra.contains(winner));
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 addEventListener('pageshow',schedule);
 schedule();
})();
