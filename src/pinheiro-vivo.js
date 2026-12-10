(() => {
 const walk=document.querySelector('.walk[data-tree-trail]');
 if(!walk||!window.requestAnimationFrame||!window.matchMedia)return;
 const views=[...walk.querySelectorAll('.walk-view')];
 if(views.length!==4)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Contornos em coordenadas da pintura, não da janela, para acompanhar o recorte e a câmera.
 // Máscaras por ramo: cada ponta tem um ponto de fixação junto ao galho.
 const canopy=[
  [
   {pivot:[.63,.18],gain:1,outline:[[.25,.08],[.4,0],[.57,0],[.71,.12],[.68,.20],[.58,.20],[.45,.15],[.29,.20],[.24,.19]]},
   {pivot:[.51,.22],gain:1.15,outline:[[.12,.32],[.21,.23],[.35,.17],[.49,.18],[.48,.29],[.36,.31],[.23,.41],[.12,.38]]},
   {pivot:[.46,.48],gain:.85,outline:[[.14,.62],[.17,.56],[.24,.48],[.35,.45],[.44,.46],[.42,.53],[.30,.56],[.18,.65]]},
   {pivot:[.97,.025],gain:1.30,outline:[[.73,0],[1,0],[1,.24],[.92,.21],[.81,.16],[.79,.085]]}
  ],
  [
   {pivot:[.36,.064],gain:1,outline:[[0,0],[.49,0],[.55,.08],[.49,.13],[.39,.1],[.28,.17],[.17,.19],[.04,.24],[0,.17]]},
   {pivot:[.55,.37],gain:.78,outline:[[.29,.53],[.31,.44],[.39,.43],[.40,.39],[.45,.36],[.55,.36],[.53,.43],[.46,.49],[.43,.54],[.32,.60]]},
   {pivot:[.91,.35],gain:1.3,outline:[[.65,.51],[.69,.42],[.77,.36],[.88,.33],[.91,.38],[.85,.52],[.70,.58]]},
   {pivot:[.96,.49],gain:1.1,outline:[[.72,.62],[.78,.55],[.86,.52],[.96,.48],[1,.53],[1,.66],[.94,.62],[.83,.64],[.75,.69]]}
  ],
  [],
  [
   {pivot:[.37,.06],gain:1,outline:[[.18,.28],[.20,.18],[.25,.18],[.34,.23],[.39,.29],[.36,.36],[.29,.34],[.23,.32]]},
   {pivot:[.32,.03],gain:1.12,outline:[[.31,.06],[.44,.09],[.52,.13],[.55,.20],[.50,.26],[.42,.25],[.35,.21],[.31,.16]]},
   {pivot:[.69,.04],gain:1,outline:[[.43,0],[.76,0],[.75,.085],[.66,.115],[.57,.115],[.49,.08]]},
   {pivot:[.81,.12],gain:1.06,outline:[[.62,.24],[.66,.19],[.72,.13],[.79,.11],[.83,.15],[.83,.22],[.76,.25],[.67,.26]]}
  ]
 ];
 const scenery=[
   {
    water:[
     [[.056,.682],[.239,.682],[.213,.711],[.168,.733],[.123,.752],[.076,.755],[.071,.733]],
     [[.107,.793],[.182,.799],[.294,.813],[.292,.824],[.259,.845],[.24,.86],[.206,.884],[.161,.901],[.151,.869],[.134,.856],[.121,.821]],
     [[.645,.684],[.987,.684],[.986,.704],[.926,.705],[.897,.709],[.883,.732],[.864,.766],[.847,.797],[.822,.803],[.789,.805],[.769,.812],[.716,.804],[.681,.785],[.690,.77],[.755,.764],[.764,.755],[.716,.734],[.686,.727],[.67,.708]]
    ],
    drops:[[.23,.32],[.31,.31],[.39,.29],[.41,.23],[.47,.18],[.52,.19],[.26,.51],[.36,.48],[.54,.30],[.79,.12],[.84,.15],[.91,.19]]},
   {
    drops:[[.22,.145],[.29,.12],[.36,.09],[.45,.08],[.50,.12],[.43,.43],[.47,.42],[.51,.40],[.66,.44],[.71,.43],[.77,.41],[.84,.56]]},
   {},
   {
    water:[[
     [.269,.450],[.812,.450],[.805,.476],[.791,.501],[.764,.520],[.736,.538],[.711,.554],[.693,.576],
     [.674,.598],[.653,.627],[.641,.641],[.625,.641],[.599,.647],[.566,.650],[.532,.653],[.494,.653],
     [.469,.646],[.457,.638],[.443,.624],[.419,.610],[.393,.596],[.371,.578],[.348,.559],[.329,.543],
     [.305,.527],[.29,.506],[.28,.483]
    ]],
    drops:[[.28,.26],[.34,.26],[.38,.19],[.41,.17],[.44,.19],[.47,.21],[.48,.08],[.55,.09],[.62,.08],[.66,.19],[.71,.19],[.76,.19]]}
 ];
 const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 let visible=false,frame=0,last=0;
 const battery=matchMedia('(max-width:760px)');
 const world=walk.querySelector('.walk-world');
 const scenes=views.map((view,i)=>({view,img:view.querySelector('.walk-shot'),spec:scenery[i],i,state:null}));
 function mask(polys,w,h,soft){
   const c=canvas(w,h),ctx=c.getContext('2d');ctx.filter='blur('+soft+'px)';ctx.fillStyle='#fff';
   for(const vertices of polys){
    ctx.beginPath();vertices.forEach(([x,y],i)=>i?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h));ctx.closePath();ctx.fill();
   }
   return c;
 }
 function prepare(item){
   if(item.state)return item.state;
   const {img,view,spec}=item;
   const factor=Math.min(1,(battery.matches?1320:1774)/img.naturalWidth);
   const w=Math.round(img.naturalWidth*factor),h=Math.round(img.naturalHeight*factor);
   if(!w||!h||!canopy[item.i].length)return null;
   const canvasEl=canvas(w,h),scratch=canvas(w,h),source=canvas(w,h);
   const base=source.getContext('2d');
   if(!base)return null;
   base.imageSmoothingQuality='high';base.drawImage(img,0,0,w,h);
   canvasEl.className='walk-life';canvasEl.hidden=true;
   view.append(canvasEl);
   const bits={out:canvasEl,ctx:canvasEl.getContext('2d'),buf:scratch,fx:scratch.getContext('2d'),source,w,h,
     boughs:canopy[item.i].map((patch,i)=>boughTile(patch,w,h,i)),
     water:spec.water?makeWater(view,img,spec.water):null};
   if(!bits.ctx||!bits.fx){canvasEl.remove();return null;}
   return item.state=bits;
 }
 function composite(s,m){
   s.fx.globalCompositeOperation='destination-in';
   s.fx.drawImage(m,0,0);
   s.fx.globalCompositeOperation='source-over';
   s.ctx.globalAlpha=.86; s.ctx.drawImage(s.buf,0,0); s.ctx.globalAlpha=1;
 }
 function boughTile({pivot,gain,outline},w,h,i){
   const pad=Math.ceil(w*.016), xs=outline.map(p=>p[0]*w),ys=outline.map(p=>p[1]*h);
   const x=Math.max(0,Math.floor(Math.min(...xs)-pad)),y=Math.max(0,Math.floor(Math.min(...ys)-pad));
   const rw=Math.min(w-x,Math.ceil(Math.max(...xs)+pad-x)),rh=Math.min(h-y,Math.ceil(Math.max(...ys)+pad-y));
   const polygon=outline.map(([a,b])=>[(a*w-x)/rw,(b*h-y)/rh]);
   const tile=canvas(rw,rh);
   return {x,y,rw,rh,heat:gain,px:pivot[0]*w-x,py:pivot[1]*h-y,i,
     mask:mask([polygon],rw,rh,w*.0046),tile,ctx:tile.getContext('2d')};
 }
 // Pulso de vento comum às agulhas e à copa, com atraso entre ramos.
 function wind(t,i){
  const u=t+i*1.6;
  const gust=Math.pow(.5+.5*Math.sin(u*.58+.7*Math.sin(u*.173)),3);
  const flutter=Math.sin(u*2.02)*(.11+.074*gust);
  return {gust, bend:.24+.81*gust+flutter,lift:.22+.56*gust};
 }
 function branches(item,s,t){
   for(const p of s.boughs){
    const {x,y,rw,rh,px,py,ctx,tile,mask}=p;
    if(!ctx)continue;
    const v=wind(t-p.i*.22,item.i);
    const angle=-p.heat*(v.bend*.014+.0025*Math.sin(t*2.6+p.i));
    ctx.clearRect(0,0,rw,rh);ctx.save();
    ctx.translate(px,py);ctx.rotate(angle);ctx.translate(-px,-py);
    ctx.drawImage(s.source,-x,-y);ctx.restore();
    ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask,0,0);
    ctx.globalCompositeOperation='source-over';
    s.ctx.drawImage(tile,x,y);
   }
 }
 // A silhueta da margem é uma barreira, não só uma máscara visual:
 // a refração nunca lê texels de raízes, pedras ou do caminho.
 function makeWater(view,img,polygons){
   const w=Math.min(img.naturalWidth,battery.matches?1080:1280);
   const h=Math.round(img.naturalHeight*w/img.naturalWidth);
   const layer=canvas(w,h), context=layer.getContext('2d');
   const source=canvas(w,h), base=source.getContext('2d',{willReadFrequently:true});
   if(!context||!base)return null;
   layer.className='walk-water-layer';layer.hidden=true;
   view.insertBefore(layer,view.querySelector('.walk-life'));
   base.imageSmoothingQuality='high';base.drawImage(img,0,0,w,h);
   const rgba=base.getImageData(0,0,w,h).data;
   const outline=mask(polygons,w,h,0), outlined=outline.getContext('2d').getImageData(0,0,w,h).data;
   const soft=mask(polygons,w,h,w*.0034).getContext('2d').getImageData(0,0,w,h).data;
   const vertices=polygons.flat(),pad=2;
   const x0=Math.floor(Math.min(...vertices.map(v=>v[0]))*w)-pad;
   const x1=Math.ceil(Math.max(...vertices.map(v=>v[0]))*w)+pad;
   const y0=Math.floor(Math.min(...vertices.map(v=>v[1]))*h)-pad;
   const y1=Math.ceil(Math.max(...vertices.map(v=>v[1]))*h)+pad;
   const stride=x1-x0;
   const frame=context.createImageData(stride,y1-y0), pixels=frame.data;
   const valid=new Uint8Array(w*h),rows=[];
   for(let j=0;j<valid.length;j++)valid[j]=outlined[j*4+3]===255?1:0;
   // Guarda interior e passagem suave, sem qualquer pixel ativo para fora do contorno.
   const guard=Math.max(2,Math.round(w*.0028));
   for(let y=y0;y<y1;y++){
    const starts=[];let from=-1;
    for(let x=x0;x<x1;x++){
     const p=y*w+x;
     const good=valid[p]&&valid[p-guard]&&valid[p+guard]&&valid[p-guard*w]&&valid[p+guard*w];
     if(good){
      if(from<0)from=x;
      const q=((y-y0)*stride+x-x0)*4;
      pixels[q+3]=Math.min(224,Math.max(0,(soft[p*4+3]-145)*2.14));
     }else if(from>=0){starts.push([from,x]);from=-1;}
    }
    if(from>=0)starts.push([from,x1]);
    if(starts.length)rows.push([y,starts]);
   }
   return {layer,context,w,h,rgba,valid,frame,rows,x0,y0,stride};
 }
 const TAU=2*Math.PI;
 function water(item,s,t){
   const lake=s.water;if(!lake)return;
   const {w,h,rgba,valid,frame,rows,x0,y0,stride}=lake,pixels=frame.data;
   const scale=w/883, top=item.i===3?.45:.68, depth=item.i===3?.205:.225;
   // Ondas de vento com ângulos distintos. Perto do horizonte elas são mais finas e quase planas.
   // Frequência lateral baixa: o reflexo ondula, em vez de a foto deslizar em faixas.
   const drift=wind(t-1.1,item.i).gust;
   for(const [y,spans] of rows){
    const p=Math.max(0,Math.min(1,(y/h-top)/depth));
    const perspective=p*p;
    const phaseA=39*Math.log1p(p*4.7)-t*3.25;
    const phaseB=23*Math.log1p(p*5.9)-t*2.05;
    const phaseC=p*20.2-t*1.41;
    const dxGain=scale*(.12+2.35*perspective)*(1+drift*.28);
    const dyGain=scale*(.14+.88*p);
    for(const [left,right] of spans)for(let x=left;x<right;x++){
     const amount=x/w, a=Math.sin(phaseA+amount*TAU*1.8), b=Math.sin(phaseB-amount*TAU*3.1);
     const fine=Math.sin(phaseC+amount*TAU*4.4);
     const shiftX=(a*.77+b*.34+fine*.18)*dxGain;
     const shiftY=(b*.63-a*.29+fine*.17)*dyGain;
     const sx=x+shiftX,sy=y+shiftY,ix=Math.floor(sx),iy=Math.floor(sy);
     let i=iy*w+ix,ax=sx-ix,ay=sy-iy;
     if(!(valid[i]&&valid[i+1]&&valid[i+w]&&valid[i+w+1])){i=y*w+x;ax=0;ay=0;}
     const q=((y-y0)*stride+x-x0)*4;
     const o=i*4,row=w*4;
     const luma=rgba[(y*w+x)*4+1]/255;
     // Só a luz já pintada no lago ganha brilho; a margem não recebe traços extras.
     const glint=1+Math.max(0,luma-.34)*(.057*a+.026*b);
     for(let c=0;c<3;c++){
      const hi=rgba[o+c]*(1-ax)+rgba[o+c+4]*ax;
      const lo=rgba[o+c+row]*(1-ax)+rgba[o+c+row+4]*ax;
      pixels[q+c]=(hi*(1-ay)+lo*ay)*glint;
     }
    }
   }
   lake.context.putImageData(frame,x0,y0);
 }
 function seed(n){return ((Math.sin(n*127.1+311.7)*43758.5453)%1+1)%1;}
 function needles(item,s,t){
   const {ctx,w,h}=s,q=w/883;
   for(const [i,[sx,sy]] of item.spec.drops.entries()){
    const span=7.4+seed(i+item.i*31)*5.6;
    const at=t+i*1.49+item.i*2.9;
    const n=i*17+Math.floor(at/span)*103;
    const age=at%span;
    const air=wind(t-age+.33,item.i);
    const fall=span*(.50+seed(n+32)*.18)+air.gust*.38;
    const p=age/fall;
    if(p>=1)continue;
    const gust=wind(t-.18,item.i);
    const twist=p*(6.7+seed(n+1)*5.8)+i*1.73;
    const depth=seed(n+9);
    const dx=p*(24+depth*43+air.gust*46)+Math.sin(twist)*(4+depth*12)*Math.sin(p*Math.PI);
    const y=Math.min(.66,sy+.23+seed(n+5)*.25);
    const ny=sy+(y-sy)*(p*.77+p*p*.23)-Math.sin(p*Math.PI*1.2)*gust.lift*.032*p;
    const x=sx*w+q*dx;
    const size=q*(.68+depth*1.03);
    const flip=.24+.76*Math.abs(Math.cos(twist*1.45));
    const edge=Math.sin(p*Math.PI);
    ctx.globalAlpha=Math.pow(edge,.58)*(.49+depth*.42);
    ctx.save();ctx.translate(x,ny*h);
    ctx.rotate(-.18+Math.sin(twist)*1.24+p*.55);
    ctx.scale(size,size*flip);
    const lit=depth>.48;
    ctx.fillStyle=lit?'#b6c9bd':'#759293';
    ctx.strokeStyle='#304d56';ctx.lineWidth=.47;
    ctx.beginPath();ctx.moveTo(-6.1,1.15);
    ctx.quadraticCurveTo(-.8,-2.55,6.9,-.65);
    ctx.quadraticCurveTo(.75,-.08,-6.1,1.15);ctx.fill();ctx.stroke();
    if(depth>.58){
     ctx.strokeStyle=lit?'#90b2b2':'#607f82';ctx.lineWidth=.77;
     ctx.beginPath();ctx.moveTo(-5.7,1.08);ctx.quadraticCurveTo(.7,-1.35,5.2,-2.75);ctx.stroke();
    }
    ctx.restore();
   }
   ctx.globalAlpha=1;
 }
 function stop(){
   if(frame)cancelAnimationFrame(frame);frame=0;last=0;
   for(const item of scenes)if(item.state){item.state.out.hidden=true;if(item.state.water)item.state.water.layer.hidden=true;}
 }
 function mayRun(){return visible&&!document.hidden&&!reduced.matches&&walk.hasAttribute('data-ready');}
 function tick(now){
   frame=0;if(!mayRun()){stop();return;}
   if(!last||now-last>=(battery.matches?40:31)){
    last=now;const t=now*.001;
    for(const item of scenes){
     const active=item.view.hasAttribute('data-on')&&canopy[item.i].length;
     const s=active?prepare(item):item.state;
     if(!s)continue;
     s.out.hidden=!active;if(s.water)s.water.layer.hidden=!active;if(!active)continue;
     s.ctx.clearRect(0,0,s.w,s.h);branches(item,s,t);water(item,s,t);needles(item,s,t);
    }
   }
   frame=requestAnimationFrame(tick);
 }
 function sync(){if(mayRun()){if(!frame)frame=requestAnimationFrame(tick);}else stop();}
 if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;sync();
 }).observe(world);
 else visible=true;
 new MutationObserver(sync).observe(walk,{attributes:true,attributeFilter:['data-ready']});
 document.addEventListener('visibilitychange',sync);
 reduced.addEventListener?.('change',sync);sync();
})();
