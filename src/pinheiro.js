(() => {
 const walk=document.querySelector('.walk[data-tree-trail]');
 if(!walk||!window.matchMedia||!window.requestAnimationFrame)return;
 const sections=[...walk.querySelectorAll('[data-tree-stop]')];
 const views=[...walk.querySelectorAll('.walk-view')];
 const links=[...walk.querySelectorAll('.walk-map-links a')];
 if(sections.length!==4||views.length!==4||links.length!==4)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const small=matchMedia('(max-width: 760px)');
 const label=walk.querySelector('.walk-place');
 const route=walk.querySelector('.trail-guide');
 const progress=walk.querySelector('.trail-progress');
 const marker=walk.querySelector('.walk-map-mark');
 const waypoints=walk.querySelector('.walk-waypoints');
 const names=sections.map((stop,i)=>{
   const heading=document.getElementById(stop.getAttribute('aria-labelledby'));
   return (heading?.innerText||links[i].getAttribute('aria-label')||'').replace(/\s+/g,' ').trim().replace(/\.$/,'');
 });
 const eyes=['51% 56%','51% 54%','48% 56%','50% 47%'];
 const pathLength=route.getTotalLength();
 const points=[0,.31,.63,1];
 // Subdividir a curva original em trechos menores que um pixel evita o
 // descompasso entre tracejado e marcador em mapas de larguras diferentes.
 const steps=Math.ceil(pathLength/.42);
 const prefixes=[];
 const xy=pt=>pt.x.toFixed(3)+' '+pt.y.toFixed(3);
 for(let n=0;n<=steps;n++){
  const pt=route.getPointAtLength(n/steps*pathLength);
  prefixes[n]=(n?prefixes[n-1]+'L':'M')+xy(pt);
 }
 for(const p of points){
  const pt=route.getPointAtLength(p*pathLength);
  const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
  dot.setAttribute('cx',pt.x);dot.setAttribute('cy',pt.y);dot.setAttribute('r','2');
  waypoints.append(dot);
 }
 const stage=walk.querySelector('.walk-stage');
 const artwork=views.map(v=>v.querySelector('.walk-shot'));
 const origins=[[.51,.52],[.57,.52],[.28,.64],[.5,.5]];
 let size=null;
 const shotLoaded=img=>!img.dataset.delayedSrc&&img.complete&&img.naturalWidth>1;
 const prepare=goal=>{
   const current=Math.min(3,Math.floor(goal));
   window.cyberSamuraiLoadShot?.(current);
   if(goal-current>.30&&current<3)window.cyberSamuraiLoadShot?.(current+1);
 };
 artwork.forEach(img=>img.addEventListener('load',()=>{if(shotLoaded(img))schedule();}));
 let frame=0,active=-1,visible=!('IntersectionObserver' in window),camera=null,last=0,lastRoute=-1;
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const mix=(a,b,t)=>a+(b-a)*t;
 const ease=(a,b,v)=>{const x=clamp((v-a)/(b-a));return x*x*(3-2*x);};
 // A linha chega ao próximo ponto no mesmo instante em que o título muda.
 const arriveAt=(()=>{
  let a=.55,b=.83;
  for(let k=0;k<18;k++){const m=(a+b)/2;if(ease(.55,.83,m)>=.59)b=m;else a=m;}
  return b;
 })();
 const stops=[0,arriveAt,1+arriveAt,2+arriveAt];
 function routePhase(pos){
  for(let i=0;i<3;i++)if(pos<stops[i+1])return mix(points[i],points[i+1],clamp((pos-stops[i])/(stops[i+1]-stops[i])));
  return 1;
 }
 function measure(){
   const vh=innerHeight,y=scrollY,top=walk.getBoundingClientRect().top+y;
   const bottom=top+walk.offsetHeight-vh;
   const starts=sections.map((el,i)=>i===0?top:el.getBoundingClientRect().top+y-vh*(small.matches?.25:.32));
   const end=Math.max(starts[3]+vh*.28,bottom);
   if(y<=starts[0])return 0;
   for(let i=0;i<3;i++)if(y<starts[i+1])return i+clamp((y-starts[i])/Math.max(1,starts[i+1]-starts[i]));
   return 3+clamp((y-starts[3])/Math.max(1,end-starts[3]));
 }
 function mapTrack(part,index){
   const p=part<.001?0:clamp(part);
   if(p!==lastRoute){
    lastRoute=p;
    const pt=route.getPointAtLength(p*pathLength);
    // A ponta do traço é calculada no mesmo ponto SVG do marcador.
    // Em p=0 não se desenha nem a ponta arredondada do traço.
    const d=p<=0?'':p>=1?route.getAttribute('d'):prefixes[Math.floor(p*steps)]+'L'+xy(pt);
    progress.setAttribute('d',d);
    marker.setAttribute('cx',pt.x.toFixed(3));marker.setAttribute('cy',pt.y.toFixed(3));
   }
   if(index===active)return;
   active=index;walk.dataset.active=String(index);label.textContent=names[index];
   links.forEach((link,i)=>i===active?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
 }
 function render(now){
   frame=0;if(!visible)return;
   const goal=measure();
   prepare(goal);
   if(motion.matches){const i=Math.min(3,Math.round(goal));mapTrack(points[i],i);return;}
   const delta=Math.min(45,now-(last||now-16));last=now;
   if(camera===null||Math.abs(camera-goal)>1.65)camera=goal;
   else{camera=mix(camera,goal,1-Math.exp(-delta/80));if(Math.abs(camera-goal)<.0025)camera=goal;}
   const i=Math.min(3,Math.floor(camera)),t=camera-i;
   const arrive=shotLoaded(artwork[i+1]||artwork[i]) ? ease(.55,.83,t) : 0;
   const {w,h,dpr}=size??(size={w:stage.clientWidth,h:stage.clientHeight,dpr:Math.min(3,devicePixelRatio||1)});
   const px=n=>Math.round(n*dpr)/dpr+'px';
   const mapI=Math.min(3,Math.floor(goal)+(goal%1>=arriveAt?1:0));
   // A câmera mantém sua suavização, mas o mapa espelha a rolagem atual sem atraso.
   mapTrack(routePhase(goal),mapI);
   if(!shotLoaded(artwork[i])) {if(camera!==goal)schedule();return;}
   for(let j=0;j<views.length;j++){
    const view=views[j],back=j===i,coming=j===i+1&&arrive>0;
    if(!back&&!coming){
     if(view.dataset.on!==undefined){delete view.dataset.on;delete view.dataset.reveal;view.style.setProperty('--scene-alpha','0');}
     continue;
    }
    view.dataset.on='';
    const v=back?t:mix(-.12,0,arrive);
    const img=artwork[j];
    const native=Math.min((img.naturalWidth||img.width)/w,(img.naturalHeight||img.height)/h);
    const headroom=clamp(native-1,.10,.24);
    const push=Math.min(headroom,small.matches?.126:j===2?.205:.177);
    // A saída é um enquadramento fixo, inclusive durante sua revelação.
    const base=j===3?1:1.033+v*push;
    const [ox,oy]=origins[j];
    const room=Math.max(0,base-1);
    const dx=clamp(([-.017,-.033,.047,.016][j])*v,-room*(1-ox),room*ox);
    const dy=clamp((j===2?.033:-.043)*v,-room*(1-oy),room*oy);
    view.style.setProperty('--scene-alpha','1');
    view.style.setProperty('--cam-left',px((dx-room*ox)*w));
    view.style.setProperty('--cam-top',px((dy-room*oy)*h));
    view.style.setProperty('--cam-w',px(base*w));
    view.style.setProperty('--cam-h',px(base*h));
    if(coming&&arrive<.99){
     view.dataset.reveal='';
     view.style.setProperty('--entry',eyes[j]);
     view.style.setProperty('--open',mix(-8,105,arrive).toFixed(1)+'%');
     view.style.setProperty('--edge',mix(1,120,arrive).toFixed(1)+'%');
    }else delete view.dataset.reveal;
   }
   const hazePosition=Math.min(camera,3);
   walk.style.setProperty('--mist-x',(Math.sin(hazePosition*1.4)*8).toFixed(2)+'%');
   walk.style.setProperty('--mist-y',(Math.cos(hazePosition*1.3)*5).toFixed(2)+'%');
   walk.style.setProperty('--haze',(.145+.05*arrive+.032*Math.sin(hazePosition*1.5)).toFixed(3));
   if(camera!==goal)schedule();else last=0;
 }
 function schedule(){if(!frame&&visible)frame=requestAnimationFrame(render);}
 function preference(){
   camera=null;last=0;
   if(motion.matches){delete walk.dataset.ready;views.forEach(v=>v.removeAttribute('style'));}
   else walk.dataset.ready='';
   schedule();
 }
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{
   visible=e.isIntersecting;if(visible){camera=null;schedule();}
 },{rootMargin:'150px'}).observe(walk);
 function resize(){size=null;schedule();}
 if('ResizeObserver' in window){const observer=new ResizeObserver(resize);observer.observe(walk);observer.observe(stage);}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',resize,{passive:true});
 motion.addEventListener?.('change',preference);preference();
})();
