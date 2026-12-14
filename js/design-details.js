// Scroll changes presentation only: document flow, links and hover targets stay intact.
(() => {
  const archive = document.querySelector('.original-archive');
  if (!archive) return;
  const hero = document.querySelector('.home-hero');
  const panels = [...archive.querySelectorAll('.project-panel')].map(element => ({element, y:0}));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  function update() {
    frame = 0;
    document.body.classList.toggle('has-scroll-motion', !reduced.matches);
    if (reduced.matches) return;
    const small = innerWidth <= 760;
    if (hero && !hero.hidden) {
      // Start with the first scroll, rather than waiting for the hero to cross the top edge.
      const progress = clamp(scrollY / Math.max(hero.offsetHeight, 1), 0, 1);
      hero.style.setProperty('--hero-drift', `${(progress * (small ? 32 : 76)).toFixed(2)}px`);
      hero.style.setProperty('--hero-copy-drift', `${(-progress * (small ? 18 : 42)).toFixed(2)}px`);
      hero.style.setProperty('--hero-photo-scale', (1 + (1-progress)*(small ? .035 : .065)).toFixed(4));
      hero.style.setProperty('--hero-layer-scale', (1-progress*(small ? .025 : .065)).toFixed(4));
      hero.style.setProperty('--hero-layer-drift', `${(progress*(small ? 18 : 46)).toFixed(2)}px`);
    }
    const large = archive.dataset.view === 'large';
    // Read every position before writing, avoiding repeated layout during scrolling.
    const positions = panels.map(({element,y}) => ({top:element.getBoundingClientRect().top-y,visible:element.getClientRects().length>0}));
    panels.forEach((panel, index) => {
      const {top,visible} = positions[index];
      let y = 0;
      if (large && visible) {
        const entry = clamp((top-innerHeight*.24)/(innerHeight*.78), 0, 1);
        const exit = clamp((innerHeight*.24-top)/innerHeight, 0, 1);
        y = entry*(small ? 24 : 44)-exit*(small ? 8 : 18);
      }
      panel.element.style.setProperty('--card-drift', `${y.toFixed(2)}px`);
      panel.y = y;
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule, {passive:true});
  addEventListener('pageshow', schedule);
  addEventListener('load', schedule, {once:true});
  reduced.addEventListener('change', () => {
    // Once translations are disabled, layout measurements no longer include them.
    if (reduced.matches) panels.forEach(panel => {panel.y=0;panel.element.style.removeProperty('--card-drift');});
    schedule();
  });
  new MutationObserver(schedule).observe(archive, {attributes:true,attributeFilter:['data-view','data-active']});
  new ResizeObserver(schedule).observe(archive);
  document.fonts?.ready.then(schedule);
  schedule();
})();
