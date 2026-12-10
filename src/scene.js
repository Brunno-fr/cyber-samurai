'use strict';
(()=>{
  const hero=document.querySelector('#cinematic'), art=document.querySelector('#art');
  const image=art.querySelector('.scene-image'), canvas=art.querySelector('#living-art');
  const dragon=art.querySelector('[data-tech="kali"]');
  const iconLayout=[{"key":"c","x":225.0,"y":311.5,"rx":39.0,"ry":42.5},{"key":"python","x":373.0,"y":366.5,"rx":45.0,"ry":42.5},{"key":"linux","x":632.0,"y":342.0,"rx":44.0,"ry":48.0},{"key":"java","x":574.5,"y":452.5,"rx":46.5,"ry":37.5},{"key":"php","x":627.5,"y":531.5,"rx":58.5,"ry":39.5},{"key":"sql","x":162.5,"y":454.0,"rx":36.5,"ry":40.0},{"key":"sqlite","x":148.5,"y":576.5,"rx":41.5,"ry":39.5},{"key":"flask","x":218.5,"y":692.5,"rx":35.5,"ry":43.5},{"key":"github","x":1000.0,"y":422.0,"rx":41.0,"ry":41.0},{"key":"ai","x":965.0,"y":515.5,"rx":59.0,"ry":45.5},{"key":"javascript","x":1322.5,"y":265.0,"rx":40.5,"ry":39.0},{"key":"html","x":1333.0,"y":380.5,"rx":38.0,"ry":38.5},{"key":"css","x":1346.0,"y":500.5,"rx":37.0,"ry":36.5},{"key":"android","x":1198.5,"y":711.5,"rx":45.5,"ry":46.5},{"key":"security","x":1129.0,"y":310.0,"rx":32.0,"ry":36.0}];
  const iconNodes=iconLayout.map(({key})=>art.querySelector('[data-tech="'+key+'"]'));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const mobile=matchMedia('(max-width: 760px) and (pointer: coarse)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const mask=new Image();
  let data=null, raf=0, visible=!('IntersectionObserver' in window), maskRequested=false, last=0, x=0,y=0,tx=0,ty=0, elapsed=0;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
  const resetTargets=()=>{for(const el of [...iconNodes,dragon]){el.style.removeProperty('--fx');el.style.removeProperty('--fy');}};
  function setup(){
    if(!visible||document.hidden||data||!image.naturalWidth||!mask.naturalWidth||reduce.matches)return;
    const w=image.naturalWidth,h=image.naturalHeight;
    const off=document.createElement('canvas');off.width=w;off.height=h;
    const work=off.getContext('2d',{willReadFrequently:true});
    try{
      work.drawImage(image,0,0,w,h);const source=work.getImageData(0,0,w,h).data;
      work.clearRect(0,0,w,h);work.drawImage(mask,0,0,w,h);
      const m=work.getImageData(0,0,w,h).data;
      const iconWeights=new Float32Array(w*h), iconGroups=new Uint8Array(w*h);
      iconLayout.forEach(({x,y,rx,ry},g)=>{
        const a=rx+14,b=ry+11, outer=1.48;
        for(let iy=Math.max(0,Math.floor(y-b*outer));iy<Math.min(h,Math.ceil(y+b*outer));iy++){
          for(let ix=Math.max(0,Math.floor(x-a*outer));ix<Math.min(w,Math.ceil(x+a*outer));ix++){
            const pos=iy*w+ix;
            const dist=Math.max(Math.abs(ix-x)/a,Math.abs(iy-y)/b);
            const v=smooth((outer-dist)/.61);
            if(v>iconWeights[pos]){iconWeights[pos]=v;iconGroups[pos]=g;}
          }
        }
      });
      const patches=[];
      // Upper scene: only marked icon regions and the feathered dragon field.
      // Lower scene: mask the water separately, away from the rocks and samurai.
      for(const water of [false,true]){
        let l=w,t=h,r=0,b=0;const pixels=[];
        const startY=water?Math.floor(h*.873):0,endY=water?h:Math.floor(h*.873);
        for(let py=startY;py<endY;py++)for(let px=0;px<w;px++){
          const pos=py*w+px,iw=iconWeights[pos],dw=m[pos*4]/255*(1-iw);
          let g=iw>dw?iconGroups[pos]:15,v=Math.max(iw,dw);
          if(water){
            g=16;
            const side=Math.min(px,w-1-px)/w;
            v=smooth((py/h-.873)/.037)*smooth((side-.015)/.08);
            // The corners include shoreline and rocks, not just the reflections.
            v*=1-.92*smooth((py/h-.944)/.055)*(1-smooth((side-.07)/.08));
          }
          if(v<.014)continue;
          l=Math.min(l,px);t=Math.min(t,py);r=Math.max(r,px);b=Math.max(b,py);pixels.push(px,py,v,g);
        }
        if(pixels.length)patches.push({l,t,pixels:Float32Array.from(pixels),patch:ctx.createImageData(r-l+1,b-t+1)});
      }
      if(!patches.length)return;
      canvas.width=w;canvas.height=h;
      data={w,h,source,patches,offsetX:new Float32Array(16),offsetY:new Float32Array(16),waveX:new Float32Array(h),waveY:new Float32Array(h)};
      hero.dataset.renderer='localized-motion';
      start();
    }catch{hero.dataset.renderer='static';}
  }
  function draw(phase,sec){
    const {w,h,source,patches,offsetX,offsetY,waveX,waveY}=data;
    for(let i=0;i<iconNodes.length;i++){
      const depth=.8+(i%4)*.21, beat=sec*(.57+(i%3)*.09)+i*1.13;
      offsetX[i]=Math.sin(beat*.88)*1.2+x*2.9*depth;
      offsetY[i]=Math.sin(beat)*2.7+y*2.1*depth;
    }
    offsetX[15]=Math.sin(phase)*.8+x*3.0;
    offsetY[15]=Math.sin(phase)*1.8+y*2.1;
    for(let row=Math.floor(h*.873);row<h;row++){
      waveX[row]=Math.sin(row*.097-sec*1.6)*2.85+Math.sin(row*.041+sec*.98)*1.65;
      waveY[row]=Math.sin(row*.064-sec*1.1)*.57;
    }
    const sxScale=art.clientWidth/w,syScale=art.clientHeight/h;
    for(const [g,el] of [...iconNodes,dragon].entries()){
      el.style.setProperty('--fx',(offsetX[g]*sxScale).toFixed(3)+'px');
      el.style.setProperty('--fy',(offsetY[g]*syScale).toFixed(3)+'px');
    }
    for(const {l,t,pixels,patch} of patches){
      const a=patch.data,pw=patch.width;
      for(let i=0;i<pixels.length;i+=4){
        const px=pixels[i],py=pixels[i+1],v=pixels[i+2],g=pixels[i+3];
        const dx=g===16?waveX[py]:offsetX[g],dy=g===16?waveY[py]:offsetY[g];
        const sx=clamp(px-dx*v,0,w-1.001),sy=clamp(py-dy*v,0,h-1.001);
        const ix=sx|0,iy=sy|0,fx=sx-ix,fy=sy-iy,j=(iy*w+ix)*4,k=j+w*4,z=((py-t)*pw+px-l)*4;
        {const p=j+0,q=k+0;const u=source[p]+(source[p+4]-source[p])*fx;const d=source[q]+(source[q+4]-source[q])*fx;a[z+0]=u+(d-u)*fy;}
        {const p=j+1,q=k+1;const u=source[p]+(source[p+4]-source[p])*fx;const d=source[q]+(source[q+4]-source[q])*fx;a[z+1]=u+(d-u)*fy;}
        {const p=j+2,q=k+2;const u=source[p]+(source[p+4]-source[p])*fx;const d=source[q]+(source[q+4]-source[q])*fx;a[z+2]=u+(d-u)*fy;}
        a[z+3]=Math.round(255*clamp(v*3,0,1));
      }
      ctx.putImageData(patch,l,t);
    }
    canvas.classList.add('ready');
  }
  function frame(now){
    raf=0;if(!data||!visible||document.hidden||reduce.matches)return;
    if(!last||now-last>=(mobile.matches?48:30)){
      const dt=last?Math.min(now-last,66):32;last=now;elapsed+=dt;
      const inertia=1-Math.exp(-dt/210);
      x+=(tx-x)*inertia;y+=(ty-y)*inertia;
      const phase=elapsed*2*Math.PI/10500;
      draw(phase,elapsed/1000);
    }
    raf=requestAnimationFrame(frame);
  }
  function start(){if(data&&visible&&!document.hidden&&!reduce.matches&&!raf){last=0;raf=requestAnimationFrame(frame)}}
  function pause(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
  function sync(){
    if(reduce.matches){
      pause();canvas.classList.remove('ready');resetTargets();
      x=y=tx=ty=0;
    }else if(document.hidden||!visible){pause();}
    else {if(!maskRequested){maskRequested=true;mask.src='assets/dragon-field.png';}setup();start();}
  }
  art.addEventListener('pointermove',e=>{
    if(!fine.matches||e.pointerType==='touch'||reduce.matches)return;
    const r=art.getBoundingClientRect();
    tx=clamp((e.clientX-r.left)*2/r.width-1,-1,1);ty=clamp((e.clientY-r.top)*2/r.height-1,-1,1);
  },{passive:true});
  art.addEventListener('pointerleave',()=>{tx=ty=0});
  fine.addEventListener('change',()=>{tx=ty=0});
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(image);
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  image.addEventListener('load',setup);mask.addEventListener('load',setup);
  sync();
})();
