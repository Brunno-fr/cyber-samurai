(() => {
  if(!window.matchMedia||!window.requestAnimationFrame||!Element.prototype.animate) return;
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  if(preference.matches)return;
  const lines=[...document.querySelectorAll('[data-intro-type] .tw-text')];
  if(lines.length!==5)return;
  let queued=0,watchdog=0,frame=0,started=false,done=false,current=null;
  const animations=[],schedule=[];
  function finish(blink=false){
    if(done)return;
    done=true;
    cancelAnimationFrame(queued);cancelAnimationFrame(frame);clearTimeout(watchdog);
    for(const a of animations)a.cancel();
    current?.classList.remove('tw-caret');
    if(blink&&!preference.matches)schedule.at(-1)?.node.classList.add('tw-done');
    document.removeEventListener('visibilitychange',onVisibility);
    preference.removeEventListener?.('change',onPreference);
    document.removeEventListener('keydown',skip);
    document.removeEventListener('pointerdown',skip);
  }
  function skip(event){if(event.type==='pointerdown'||event.key==='Tab'||event.key==='Escape')finish();}
  function onPreference(){if(preference.matches)finish();}
  function onVisibility(){
    if(document.hidden){if(started)finish();else cancelAnimationFrame(queued);}
    else if(!started&&!done){cancelAnimationFrame(queued);queued=requestAnimationFrame(start);}
  }
  function start(){
    if(done||started||document.hidden||preference.matches)return;
    started=true;
    try{
      let at=140;
      for(const [i,root] of lines.entries()){
        const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
        const raw=[];while(walker.nextNode())raw.push(walker.currentNode);
        for(const text of raw){
          const part=document.createDocumentFragment();
          for(const char of Array.from(text.nodeValue)){
            if(/\s/.test(char)){part.append(char);at+=i>=2?10:25;continue;}
            const letter=document.createElement('span');letter.className='tw-char';letter.textContent=char;
            part.append(letter);schedule.push({node:letter,at});
            at+=[53,33,12,30,14][i];
            if(i===0&&char===',')at+=170;
            if(i===2&&char==='.')at+=90;
          }
          text.replaceWith(part);
        }
        at+=[210,135,100,120,0][i];
      }
      if(!schedule.length){finish();return;}
      const base=document.timeline.currentTime??performance.now();
      for(const {node,at} of schedule){
        // Backwards fill only: every letter returns to the normal visible style when its delay ends.
        const a=node.animate([{opacity:0},{opacity:0}],{delay:at,duration:1,fill:'backwards'});
        animations.push(a);a.startTime=base;
      }
      const end=schedule.at(-1).at+18;
      function cursor(){
        const now=(document.timeline.currentTime??performance.now())-base;
        let last=null;for(const entry of schedule){if(entry.at>now)break;last=entry.node;}
        if(last!==current){current?.classList.remove('tw-caret');current=last;current?.classList.add('tw-caret');}
        if(now>=end){finish(true);return;}
        frame=requestAnimationFrame(cursor);
      }
      watchdog=setTimeout(finish,end+360);
      frame=requestAnimationFrame(cursor);
    }catch{finish();}
  }
  document.addEventListener('visibilitychange',onVisibility);
  preference.addEventListener?.('change',onPreference);
  document.addEventListener('keydown',skip);
  document.addEventListener('pointerdown',skip,{passive:true});
  onVisibility();
})();
