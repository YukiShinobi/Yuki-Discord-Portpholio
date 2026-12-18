(() => {
  // Delegate to the document so newly mounted views also respond.
  function trackSurface() {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const links = '.navlinks a, .filters button';
    const cards = '.project-card, .interest-card';
    let frame = 0;
    let previous = null;
  
    function lightItem(item) {
      if (previous === item) return;
      const from = previous?.parentElement === item.parentElement ? previous : null;
      const axis = 'left';
      const offset = from ? from.getBoundingClientRect()[axis] - item.getBoundingClientRect()[axis] : 0;
      item.style.setProperty('--lamp-offset', offset + 'px');
      previous = item;
    }
  
    function focus(event) {
      if (!motion.matches || !(event.target instanceof Element)) return;
      const link = event.target.closest(links);
      if (link instanceof HTMLElement) lightItem(link);
    }
  
    function move(event) {
      if (!motion.matches || !fine.matches || event.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!(event.target instanceof Element) || !event.target.isConnected) return;
        const link = event.target.closest(links);
        if (link instanceof HTMLElement) lightItem(link);
        const panel = event.target.closest(cards);
        if (!(panel instanceof HTMLElement)) return;
        const rect = panel.getBoundingClientRect();
        panel.style.setProperty('--shine-x', Math.round(event.clientX - rect.left) + 'px');
        panel.style.setProperty('--shine-y', Math.round(event.clientY - rect.top) + 'px');
      });
    }
  
    document.addEventListener('focusin', focus);
    document.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('focusin', focus);
      document.removeEventListener('pointermove', move);
    };
  }
  trackSurface();
})();

(() => {
  const nav = document.querySelector('body > nav');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (nav) {
    const update = () => nav.classList.toggle('compact', window.scrollY > 36);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }
  const frame = document.querySelector('.orb-wrap');
  if (!frame) return;
  const portrait = frame.querySelector('.orb');
  frame.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const box = frame.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    portrait.style.setProperty('--pitch', -y * 19 + 'deg');
    portrait.style.setProperty('--yaw', x * 22 + 'deg');
  });
  frame.addEventListener('pointerleave', () => {
    portrait.style.removeProperty('--pitch');
    portrait.style.removeProperty('--yaw');
  });

  const search = document.querySelector('.find-build input');
  const buttons = Array.from(document.querySelectorAll('.filters .filter'));
  const cards = Array.from(document.querySelectorAll('#projects article'));
  const message = document.getElementById('matches');
  let selected = 'all';
  const transitions = new Map();
  function showMatches() {
    const term = search.value.trim().toLowerCase();
    const animate = !reduced.matches && 'animate' in Element.prototype;
    const before = new Map();
    for (const card of cards) {
      if (animate && !card.hidden) before.set(card, card.getBoundingClientRect());
      transitions.get(card)?.cancel();
    }
    for (const btn of buttons) {
      const active = selected === btn.dataset.filter;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('active', active);
    }
    for (const card of cards) {
      card.hidden = (selected !== 'all' && selected !== card.dataset.category) ||
        !card.textContent.toLowerCase().includes(term);
    }
    const visible = cards.filter(card => !card.hidden);
    message.textContent = !visible.length ? 'No matches. Try another word or category.' :
      term ? visible.length + (visible.length === 1 ? ' project' : ' projects') : '';
    if (!animate) return;
    visible.forEach((card, i) => {
      const old = before.get(card);
      const next = card.getBoundingClientRect();
      const x = old ? old.left - next.left : 0;
      const y = old ? old.top - next.top : 14;
      if (old && !x && !y) return;
      const start = old && Math.abs(y) < innerHeight
        ? {translate:x + 'px ' + y + 'px'} : {opacity:.24,scale:.96,translate:'0 14px'};
      transitions.set(card,card.animate([start,{translate:'0 0',opacity:1,scale:1}],
        {duration:360,delay:old ? 0 : i * 32,fill:'backwards',easing:'cubic-bezier(.17,.85,.27,1)'}));
    });
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.dataset.filter === selected) return;
      if (!reduced.matches) {
        const old = buttons.find(item => item.dataset.filter === selected).getBoundingClientRect();
        const next = button.getBoundingClientRect();
        button.style.setProperty('--tab-x', old.left + (old.width - next.width) / 2 - next.left + 'px');
        button.style.setProperty('--tab-y', old.top - next.top + 'px');
        button.style.setProperty('--tab-size', String(old.width / Math.max(1, next.width)));
      }
      selected = button.dataset.filter;
      showMatches();
    });
  }
  search.addEventListener('input', showMatches);
  showMatches();
})();
