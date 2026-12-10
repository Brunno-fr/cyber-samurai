(() => {
 const panel=document.getElementById('pg-chat');
 const filter=document.getElementById('pg-refraction'),map=document.getElementById('pg-optics-map');
 if(!panel||!filter||!map||!window.ResizeObserver||!CSS.supports('backdrop-filter','url("#pg-refraction")'))return;
 const media=['(prefers-reduced-transparency: reduce)','(forced-colors: active)'].map(q=>matchMedia(q));
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 let key='',generation=0;
 function update(){
  if(media.some(m=>m.matches)){delete panel.dataset.optics;key='';generation++;return;}
  const w=panel.offsetWidth,h=panel.offsetHeight;
  if(!w||!h)return;
  const r=Math.min(parseFloat(getComputedStyle(panel).borderTopLeftRadius),w/2,h/2),rim=20;
  const dims=[w,h,r].join(':');if(dims===key)return;
  key=dims;delete panel.dataset.optics;
  const run=++generation;
  canvas.width=w;canvas.height=h;
  const image=ctx.createImageData(w,h),pixels=image.data;
  // Meio neutro; somente a borda arredondada desloca a luz.
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   let u=0,v=0;
   if(x<rim+r||x>=w-rim-r||y<rim+r||y>=h-rim-r){
    const ax=x+.5-w/2,ay=y+.5-h/2;
    const dx=Math.abs(ax)-w/2+r,dy=Math.abs(ay)-h/2+r;
    const ox=Math.max(dx,0),oy=Math.max(dy,0),l=Math.hypot(ox,oy);
    const d=r-l-Math.min(Math.max(dx,dy),0);
    if(d>0&&d<rim){
     const strength=-31*ease(d/3)*(1-ease((d-2)/(rim-2)));
     u=(l?ox/l:dx>dy?1:0)*Math.sign(ax)*strength;
     v=(l?oy/l:dy>=dx?1:0)*Math.sign(ay)*strength;
    }
   }
   pixels[i]=Math.round(127.5+u);pixels[i+1]=Math.round(127.5+v);pixels[i+2]=128;pixels[i+3]=255;
  }
  ctx.putImageData(image,0,0);
  const src=canvas.toDataURL();
  const probe=new Image();
  probe.onload=()=>{
   if(run!==generation)return;
   for(const el of [filter,map]){el.setAttribute('width',w);el.setAttribute('height',h);}
   map.setAttribute('href',src);
   panel.dataset.optics='';
  };
  probe.src=src;
 }
 new ResizeObserver(update).observe(panel,{box:'border-box'});
 media.forEach(m=>m.addEventListener('change',update));
})();
