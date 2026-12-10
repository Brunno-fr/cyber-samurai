(() => {
  const button=document.querySelector('#lake-sound');
  const config=document.querySelector('#lake-score');
  const status=document.querySelector('#lake-sound-status');
  const effectsButton=document.querySelector('#lake-effects');
  const effectsStatus=document.querySelector('#lake-effects-status');
  const samurai=document.querySelector('#habilidades');
  const tree=document.querySelector('[data-tree-trail]');
  const Ctx=window.AudioContext||window.webkitAudioContext;
  if(!button||!config||!status||!samurai||!tree||!Ctx)return;
  let fxEnabled=Boolean(effectsButton),fxRevision=0,tapRevision=0;
  const tracks={
    opening:{title:'Caminho do Samurai',url:config.dataset.opening,gain:.83},
    samurai:{title:'Lago ao Luar',url:config.dataset.samurai,gain:1},
    tree:{title:'Pinheiros na Neblina',url:config.dataset.tree,gain:.74}
  };
  const buffers=new Map();
  const voices=new Set();
  const feedback=new Map(), feedbackLoading=new Map(), taps=new Map();
  const feedbackURLs={hover:config.dataset.hover,click:config.dataset.click,linuTap:config.dataset.linuTap,linuSeat:config.dataset.linuSeat};
  const iconControls='.cinematic .hotspot,.project-orbit,.project-action,.archive-trigger,.cert-badge,.lake-next';
  function loadFeedback(kind){
    if(feedback.has(kind))return Promise.resolve(feedback.get(kind));
    if(!feedbackURLs[kind])return Promise.resolve(null);
    if(!feedbackLoading.has(kind)){
      const ready=fetch(feedbackURLs[kind],{credentials:'same-origin'})
        .then(r=>{if(!r.ok)throw Error('Efeito indisponível');return r.arrayBuffer();})
        .then(data=>ctx.decodeAudioData(data))
        .then(buffer=>{feedback.set(kind,buffer);return buffer;})
        .catch(()=>null)
        .finally(()=>feedbackLoading.delete(kind));
      feedbackLoading.set(kind,ready);
    }
    return feedbackLoading.get(kind);
  }
  async function unlockFeedback(kind='click'){
    ctx??=new Ctx();
    if(ctx.state!=='running')await ctx.resume();
    if(!fxEnabled)return null;
    void loadFeedback('hover');
    return loadFeedback(kind);
  }
  function haltFeedback(kind){
    const tap=taps.get(kind);
    if(!tap)return;
    taps.delete(kind);
    tap.level.disconnect();
    try{tap.source.stop();}catch{}
  }
  let lastHover=-Infinity,lastClick=-Infinity;
  function playFeedback(kind,delay=0){
    if(!fxEnabled||ctx?.state!=='running')return;
    const buffer=feedback.get(kind);
    if(!buffer)return;
    const now=ctx.currentTime;
    if(kind==='hover'){
      if(now-lastHover<.18||now-lastClick<.14)return;
      lastHover=now;
    }else if(kind!=='linuSeat'){
      if(now-lastClick<.055)return;
      lastClick=now;haltFeedback('hover');
    }
    haltFeedback(kind);
    const source=ctx.createBufferSource(),level=ctx.createGain();
    source.buffer=buffer;
    level.gain.value={hover:.43,click:.65,linuTap:.60,linuSeat:.64}[kind];
    const tap={source,level};taps.set(kind,tap);
    source.connect(level).connect(ctx.destination);
    source.onended=()=>{
      if(taps.get(kind)===tap)taps.delete(kind);
      source.disconnect();level.disconnect();
    };
    source.start(ctx.currentTime+delay);
  }
  function iconAt(target){
    const icon=target instanceof Element?target.closest(iconControls):null;
    return icon&&!icon.matches(':disabled,[aria-disabled="true"]')?icon:null;
  }
  document.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse'||!fxEnabled)return;
    const icon=iconAt(e.target);
    if(icon && !(e.relatedTarget instanceof Node && icon.contains(e.relatedTarget)))playFeedback('hover');
  },{passive:true});
  let linuGesture=null;
  document.addEventListener('click',e=>{
    if(!e.isTrusted||!fxEnabled||effectsButton?.contains(e.target))return;
    const launcher=e.target instanceof Element?e.target.closest('#pg-launch'):null;
    if(launcher&&launcher.closest('.pg-widget')?.dataset.state!=='closed')return;
    const icon=launcher||iconAt(e.target),kind=launcher?'linuTap':'click';
    if(launcher){
      const ready=unlockFeedback(kind);
      linuGesture={launcher,ready,revision:fxRevision};
      ready.then(()=>{if(fxEnabled&&linuGesture?.ready===ready&&linuGesture.revision===fxRevision)void loadFeedback('linuSeat');}).catch(()=>{});
    }
    if(ctx?.state==='running'&&feedback.has(kind)){
      if(!feedback.has('hover'))void loadFeedback('hover');
      if(icon)playFeedback(kind);
      return;
    }
    const ticket=++tapRevision,revision=fxRevision,started=performance.now();
    const ready=launcher?linuGesture.ready:unlockFeedback(kind);
    ready.then(buffer=>{
      if(buffer&&icon&&fxEnabled&&fxRevision===revision&&tapRevision===ticket&&performance.now()-started<650)playFeedback(kind);
    }).catch(()=>{});
  },{capture:true,passive:true});
  document.addEventListener('linu:dock-seated',e=>{
    const gesture=linuGesture;
    if(!gesture||gesture.launcher!==e.target||!fxEnabled||gesture.revision!==fxRevision)return;
    linuGesture=null;
    const started=performance.now();
    gesture.ready.then(()=>loadFeedback('linuSeat')).then(buffer=>{
      if(!buffer||!fxEnabled||gesture.revision!==fxRevision)return;
      const elapsed=performance.now()-started,delay=e.detail?.instant ? .16 : 0;
      if(elapsed<delay*1000+150)playFeedback('linuSeat',Math.max(0,delay-elapsed/1000));
    }).catch(()=>{});
  });
  let ctx,active=null,musicEnabled=false,requested=null,revision=0,scrollTimer=0,frame=0;
  const zone=(reference=requested??active?.key)=> {
    const a=samurai.getBoundingClientRect().top;
    const b=tree.getBoundingClientRect().top;
    const guide=innerHeight*.46;
    const slack=Math.min(42,innerHeight*.065);
    return b<guide+(reference==='tree'?slack:-slack)?'tree':
      a<guide+(reference==='samurai'?slack:-slack)?'samurai':'opening';
  };
  function show(on){
    button.setAttribute('aria-pressed',String(on));
  }
  function receive(key){
    if(!buffers.has(key)){
      const p=fetch(tracks[key].url,{credentials:'same-origin'})
        .then(r=>{if(!r.ok)throw Error('Áudio indisponível');return r.arrayBuffer();})
        .then(bytes=>ctx.decodeAudioData(bytes))
        .catch(err=>{buffers.delete(key);throw err;});
      buffers.set(key,p);
    }
    return buffers.get(key);
  }
  function muteVoice(voice,duration){
    if(!voice||!voices.has(voice))return;
    const now=ctx.currentTime;
    // Hold the real ramp position, so reversing scroll never causes a jump.
    const volume=voice.fadeAt===undefined?voice.peak*Math.min(1,Math.max(0,(now-voice.start)/voice.rise)):voice.fadeFrom*Math.max(0,1-(now-voice.fadeAt)/voice.fadeLength);
    voice.fadeAt=now;voice.fadeFrom=volume;voice.fadeLength=duration;
    voice.level.gain.cancelScheduledValues(now);
    voice.level.gain.setValueAtTime(volume,now);
    voice.level.gain.linearRampToValueAtTime(0,now+duration);
    voice.ended=true;
    try{voice.source.stop(now+duration+.02);}catch{}
  }
  function forceSilence(){
    for(const voice of voices){
      voice.level.gain.cancelScheduledValues(ctx.currentTime);
      voice.level.gain.setValueAtTime(0,ctx.currentTime);
      if(!voice.ended){voice.ended=true;try{voice.source.stop();}catch{}}
    }
  }
  function stop(message='Trilha pausada.',immediate=false){
    revision++;musicEnabled=false;requested=null;clearTimeout(scrollTimer);
    if(ctx){
      if(immediate)forceSilence();
      else for(const voice of voices)muteVoice(voice,.12);
    }
    active=null;delete button.dataset.track;
    button.removeAttribute('aria-busy');show(false);status.textContent=message;
  }
  async function change(key){
    if(!musicEnabled||requested===key||active?.key===key&&requested===null)return;
    const id=++revision;requested=key;
    if(!active){
      button.setAttribute('aria-busy','true');
      status.textContent='Carregando a trilha.';
    }
    try{
      const buffer=await receive(key);
      if(!musicEnabled||revision!==id)return;
      if(active?.key===key){requested=null;return;}
      const now=ctx.currentTime;
      const rise=active?1.35:.48;
      const peak=tracks[key].gain;
      const source=ctx.createBufferSource(),level=ctx.createGain();
      source.buffer=buffer;source.loop=true;
      level.gain.setValueAtTime(0,now);
      level.gain.linearRampToValueAtTime(peak,now+rise);
      source.connect(level).connect(ctx.destination);
      const voice={key,source,level,rise,start:now,peak,ended:false};
      voices.add(voice);
      source.onended=()=>{voices.delete(voice);source.disconnect();level.disconnect();};
      source.start(now);
      if(active)muteVoice(active,rise);
      active=voice;requested=null;
      button.dataset.track=key;
      button.removeAttribute('aria-busy');status.textContent='Tocando: '+tracks[key].title+'.';
    }catch{
      if(id!==revision)return;
      requested=null;button.removeAttribute('aria-busy');
      if(!active)stop('Não foi possível tocar a trilha. Tente novamente.');
    }
  }
  function scrolled(){
    if(frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      if(!musicEnabled)return;
      clearTimeout(scrollTimer);
      if(zone()!==(requested??active?.key))scrollTimer=setTimeout(()=>change(zone()),120);
    });
  }
  button.addEventListener('click',async()=>{
    if(musicEnabled){stop();return;}
    try{
      ctx??=new Ctx();
      musicEnabled=true;show(true);
      const started=++revision;
      await ctx.resume();
      if(musicEnabled&&started===revision)change(zone());
    }catch{stop('Não foi possível tocar a trilha. Tente novamente.');}
  });
  function muteFeedback(){
    fxRevision++;fxEnabled=false;
    if(effectsButton)effectsButton.setAttribute('aria-pressed','false');
    for(const kind of taps.keys())haltFeedback(kind);linuGesture=null;lastHover=lastClick=-Infinity;
  }
  if(effectsButton){
    effectsButton.addEventListener('click',async()=>{
      if(fxEnabled){muteFeedback();return;}
      fxEnabled=true;
      effectsButton.setAttribute('aria-pressed','true');
      const ticket=++fxRevision;
      try{
        await unlockFeedback();
      }catch{
        if(ticket!==fxRevision)return;
        muteFeedback();
        if(effectsStatus)effectsStatus.textContent='Não foi possível ativar os efeitos. Tente novamente.';
      }
    });
    effectsButton.hidden=false;
  }
  addEventListener('scroll',scrolled,{passive:true});
  addEventListener('resize',scrolled,{passive:true});
  addEventListener('pagehide',()=>{stop('',true);fxRevision++;linuGesture=null;for(const kind of taps.keys())haltFeedback(kind);});
  show(false);button.hidden=false;scrolled();
})();
