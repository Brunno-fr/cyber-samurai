(() => {
 const hero=document.querySelector('.lake-intro'), base=document.getElementById('lake-plate');
 const canvas=document.getElementById('lake-water-fx');
 if(!hero||!base||!canvas||!window.MutationObserver)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const small=matchMedia('(max-width:640px)');
 // Cada perímetro é água visível na placa original. A margem, os personagens
 // e as varas são exclusões de geometria, não um desfoque no resultado.
 const basins=[
  [[197,372],[524,363],[737,370],[787,379],[878,446],[955,505],[952,527],[917,541],[896,574],[855,609],[817,641],[790,681],[748,708],[687,743],[642,767],[579,803],[505,837],[433,852],[196,850]],
  [[845,374],[993,366],[1028,373],[1022,401],[1009,413],[1012,433],[1032,440],[1019,461],[1007,472],[976,481],[947,450],[903,413]],
  [[1202,368],[1669,367],[1669,625],[1640,620],[1613,614],[1588,609],[1512,602],[1456,607],[1435,581],[1436,542],[1422,519],[1402,497],[1380,464],[1358,451],[1329,436],[1299,437],[1277,449],[1255,472],[1244,509],[1245,558],[1238,577],[1227,565],[1238,521],[1235,486],[1230,452],[1208,417],[1198,395]]
 ];
 const canvasOf=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e;};
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 const smooth=x=>(x=clamp(x,0,1),x*x*(3-2*x));
 let built=null,loading=false,broken=false,raf=0,last=0,clock=0;
 const canRun=()=>!broken&&!reduce.matches&&!document.hidden&&hero.hasAttribute('data-lake-active');
 async function prepare(){
  const image=new Image();
  image.src=base.getAttribute('href');
  await image.decode();
  const X=185,Y=345,W=1485,H=508;
  const scale=small.matches?.70:1,w=Math.round(W*scale),h=Math.round(H*scale);
  canvas.width=w;canvas.height=h;
  const context=canvas.getContext('2d'),m=canvasOf(w,h).getContext('2d',{willReadFrequently:true});
  const source=canvasOf(w,h).getContext('2d',{willReadFrequently:true});
  if(!context||!m||!source)throw Error('Canvas indisponível');
  source.drawImage(image,X,Y,W,H,0,0,w,h);
  m.setTransform(w/W,0,0,h/H,-X*w/W,-Y*h/H);
  for(const shape of basins){
   m.beginPath();m.moveTo(...shape[0]);shape.slice(1).forEach(p=>m.lineTo(...p));m.closePath();m.fill();
  }
  m.globalCompositeOperation='destination-out';m.lineCap='round';
  m.beginPath();m.moveTo(1412,530);m.quadraticCurveTo(1497,354,1593,372);m.lineWidth=18;m.stroke();
  const mask=m.getImageData(0,0,w,h).data;
  const dist=new Uint8Array(w*h);
  for(let p=0;p<dist.length;p++)dist[p]=mask[p*4+3]===255?64:0;
  // Distância ao limite. A amostragem tem uma guarda maior que a onda máxima,
  // e a borda some para dentro da água, sem arrastar pixels de terra.
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=y*w+x;dist[i]=Math.min(dist[i],1+dist[i-1],1+dist[i-w]);
  }
  for(let y=h-2;y>0;y--)for(let x=w-2;x>0;x--){
   const i=y*w+x;dist[i]=Math.min(dist[i],1+dist[i+1],1+dist[i+w]);
  }
  const data=source.getImageData(0,0,w,h).data,frame=context.createImageData(w,h),paths=[];
  const cosX=new Float32Array(w),sinX=new Float32Array(w),cosB=new Float32Array(w),sinB=new Float32Array(w);
  for(let x=0;x<w;x++){
   const u=x/scale+X;
   const a=u*.028,b=u*.047+1.2*Math.sin(u*.007);
   cosX[x]=Math.cos(a);sinX[x]=Math.sin(a);cosB[x]=Math.cos(b);sinB[x]=Math.sin(b);
  }
  for(let y=1;y<h-1;y++){
   const spans=[];let start=-1;
   for(let x=1;x<w-1;x++){
    const i=y*w+x,inside=dist[i]>=Math.ceil(8*scale);
    if(inside){
     if(start<0)start=x;
     frame.data[i*4+3]=Math.round(252*smooth((dist[i]/scale-7)/22));
    }else if(start>=0){spans.push(start,x);start=-1;}
   }
   if(start>=0)spans.push(start,w-1);
   if(spans.length){
    const dy=y/scale+Y-354;
    // Ondas finas no horizonte, gradualmente mais largas em primeiro plano.
    paths.push({y,spans,a:13.6*Math.log1p(dy*.021), b:8.9*Math.log1p(dy*.025),
      depth:smooth(dy/150), amp:scale*(.69+2.58*smooth(dy/320))});
   }
  }
  return {context,data,frame,paths,w,h,scale,cosX,sinX,cosB,sinB};
 }
 function draw(state,t){
  const {context,data,frame,paths,w,scale,cosX,sinX,cosB,sinB}=state;
  const dst=frame.data, strength=.83+.17*Math.sin(t*.84+.55*Math.sin(t*.45));
  const stride=w*4;
  for(const {y,spans,a,b,depth,amp} of paths){
   const aa=a-t*2.44,bb=b+t*1.71,sa=Math.sin(aa),ca=Math.cos(aa),sb=Math.sin(bb),cb=Math.cos(bb);
   for(let n=0;n<spans.length;n+=2)for(let x=spans[n];x<spans[n+1];x++){
    const swell=sa*cosX[x]+ca*sinX[x],cross=sb*cosB[x]+cb*sinB[x];
    let xx=x+amp*strength*(swell*.86+cross*.45);
    let yy=y+amp*strength*(cross*.5-swell*.21);
    const iy=Math.floor(yy),ix=Math.floor(xx),fx=xx-ix,fy=yy-iy;
    const p=(iy*w+ix)*4,o=(y*w+x)*4;
    const light=data[o]*.2126+data[o+1]*.7152+data[o+2]*.0722;
    const shimmer=(Math.max(0,swell)*.048-cross*.016)*Math.max(0,light-23)*(.62+.38*depth);
    for(let c=0;c<3;c++){
     const u=data[p+c]+(data[p+4+c]-data[p+c])*fx;
     const v=data[p+stride+c]+(data[p+stride+4+c]-data[p+stride+c])*fx;
     dst[o+c]=u+(v-u)*fy+shimmer;
    }
   }
  }
  context.putImageData(frame,0,0);
 }
 function tick(now){
  raf=0;
  if(!canRun()||!built){last=0;return;}
  const gap=now-last;
  if(last===0||gap>=1000/(small.matches?23:28)-3){
   clock+=last?Math.min(.075,gap/1000):.016;last=now;
   draw(built,clock);
   hero.setAttribute('data-lake-optics','');
  }
  raf=requestAnimationFrame(tick);
 }
 function reconcile(){
  if(!canRun()){
   if(raf)cancelAnimationFrame(raf);raf=0;last=0;
   hero.removeAttribute('data-lake-optics');
   return;
  }
  if(built){if(!raf)raf=requestAnimationFrame(tick);return;}
  if(!loading){
   loading=true;
   prepare().then(scene=>{built=scene;loading=false;reconcile();}).catch(()=>{broken=true;loading=false;reconcile();});
  }
 }
 new MutationObserver(reconcile).observe(hero,{attributes:true,attributeFilter:['data-lake-active']});
 reduce.addEventListener?.('change',reconcile);
 document.addEventListener('visibilitychange',reconcile);
 reconcile();
})();
