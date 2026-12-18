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
