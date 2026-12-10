(() => {
  const groups = [...document.querySelectorAll('.project-orbits')];
  const nodes = groups.flatMap(group => [...group.querySelectorAll('.project-node')]);
  const desktop = matchMedia('(hover:hover) and (pointer:fine)');
  let active = null;
  let pending;
  function place(node) {
    const group = node.parentElement.getBoundingClientRect();
    const button = node.querySelector(desktop.matches ? '.project-desktop' : '.project-touch').getBoundingClientRect();
    const width = Math.min(250, group.width);
    const left = desktop.matches ? button.left + button.width/2 - group.left - width/2 : (group.width-width)/2;
    node.style.setProperty('--balloon-left', Math.max(0,Math.min(group.width-width,left))+'px');
    if (!desktop.matches) {
      const balloon = node.querySelector('.project-balloon');
      node.parentElement.style.setProperty('--balloon-space', Math.ceil(balloon.getBoundingClientRect().height + 6)+'px');
    }
  }
  function close() {
    clearTimeout(pending);
    if (!active) return;
    active.removeAttribute('data-open');
    active.classList.remove('project-hybrid');
    active.parentElement.style.removeProperty('--balloon-space');
    active.querySelector('.project-orbit.project-touch').setAttribute('aria-expanded','false');
    active = null;
  }
  function open(node) {
    clearTimeout(pending);
    if (active !== node) close();
    node.setAttribute('data-open','');
    place(node);
    node.querySelector('.project-orbit.project-touch').setAttribute('aria-expanded','true');
    active = node;
  }
  for (const node of nodes) {
    const link = node.querySelector('.project-orbit.project-desktop');
    const button = node.querySelector('.project-orbit.project-touch');
    const balloon = node.querySelector('.project-balloon');
    link.addEventListener('pointerenter',e => { if (desktop.matches && e.pointerType !== 'touch') open(node); });
    link.addEventListener('focus',() => { if (desktop.matches && link.matches(':focus-visible')) open(node); });
    link.addEventListener('click',e => {
      if (e.pointerType !== 'touch') return;
      e.stopPropagation();
      e.preventDefault();
      active === node ? close() : open(node);
      node.classList.toggle('project-hybrid',active === node);
    });
    button.addEventListener('click',() => active === node ? close() : open(node));
    balloon.addEventListener('pointerenter',() => clearTimeout(pending));
    node.addEventListener('pointerleave',e => {
      if (e.pointerType === 'touch' || active !== node) return;
      pending = setTimeout(() => {
        if (active === node && !link.matches(':focus-visible') && !balloon.matches(':hover')) close();
      }, 140);
    });
    node.addEventListener('focusout',e => {
      if (desktop.matches && active === node && !e.relatedTarget?.closest('#detail') && !node.contains(e.relatedTarget) && !node.matches(':hover')) close();
    });
  }
  document.addEventListener('click',e => {
    const prior = active;
    if (prior && !prior.contains(e.target)) setTimeout(() => { if (active === prior) close(); },0);
  });
  const folder = document.querySelector('#mais-projetos summary');
  folder?.addEventListener('pointerleave',() => folder.removeAttribute('data-tip-muted'));
  folder?.addEventListener('blur',() => folder.removeAttribute('data-tip-muted'));
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && folder?.matches(':hover,:focus-visible')) folder.setAttribute('data-tip-muted','');
    if (e.key === 'Escape' && active && !document.querySelector('#detail[open]')) {
      const node = active;
      if (node.querySelector('.project-action') === document.activeElement) {
        node.querySelector(desktop.matches ? '.project-desktop' : '.project-orbit.project-touch').focus();
      }
      close();
    }
  });
  document.querySelector('#mais-projetos')?.addEventListener('toggle',e => {
    if (!e.target.open && active?.closest('#mais-projetos')) close();
  });
  document.querySelector('#detail')?.addEventListener('close',() => {
    if (desktop.matches && active?.closest('.project-studies')) close();
  });
  desktop.addEventListener('change',close);
  addEventListener('resize',() => { if (active) place(active); },{passive:true});
})();
