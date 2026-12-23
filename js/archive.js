// Header category links work as ordinary pages and as quick in-page filters.
(() => {
  const archive = document.querySelector('.original-archive');
  if (!archive) return;
  document.querySelectorAll('a[href],link[href]').forEach((e) => {
    const href = e.getAttribute('href');
    if (href && !/^(?:#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) e.href = new URL(href, location.href).href;
  });
  archive.querySelectorAll('img[src]').forEach((e) => {
    e.src = new URL(e.getAttribute('src'), location.href).href;
    if (e.srcset) e.srcset = e.getAttribute('srcset').split(',').map((part) => {
      const [url,...size] = part.trim().split(/\s+/);
      return [new URL(url,location.href).href,...size].join(' ');
    }).join(', ');
  });
  const cards = [...archive.querySelectorAll('.project-panel')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const hero = document.querySelector('.home-hero');
  const categorySections = [...archive.querySelectorAll('[data-only]')];
  const status = archive.querySelector('[data-status]');
  const work = archive.querySelector('.work-toolbar') || archive.querySelector('#work');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Set();
  function show(category, animate = true) {
    animations.forEach((a) => a.cancel());
    animations.clear();
    archive.dataset.active = category;
    const label = filters.find(link => link.dataset.filter === category)?.textContent.trim();
    if (label) document.title = `${label} — Chen-Hsi Wu`;
    if (hero) hero.hidden = category !== 'all';
    let count = 0;
    cards.forEach((card) => {
      const visible = category === 'all' || card.dataset.category === category;
      card.style.display = visible ? 'block' : 'none';
      if (!visible) return;
      if (animate && !motion.matches && typeof card.animate === 'function') {
        const animation = card.animate([{opacity:0},{opacity:1}], {duration:240,delay:Math.min(count,4)*24,fill:'backwards'});
        animations.add(animation);
        animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
      }
      count++;
    });
    categorySections.forEach(section => section.hidden = section.dataset.only !== category);
    filters.forEach((a) => a.dataset.filter === category ? a.setAttribute('aria-current','true') : a.removeAttribute('aria-current'));
    const studies = categorySections.filter(section => !section.hidden).reduce((total, section) => total + section.querySelectorAll('[data-study]').length, 0);
    status.textContent = `Showing ${count} project${count === 1 ? '' : 's'}${studies ? ` and ${studies} visual studies` : ''}.`;
  }
  filters.forEach((a) => a.addEventListener('click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(a.dataset.filter);
    history.pushState({}, '', a.href);
    work.scrollIntoView({behavior:motion.matches?'auto':'smooth',block:'start'});
  }));
  addEventListener('popstate', () => {
    const category = location.pathname.match(/\/category\/([^/]+)/)?.[1] || 'all';
    show(category);
  });
  motion.addEventListener('change', () => { if (motion.matches) animations.forEach((a) => a.cancel()); });
  show(archive.dataset.active || 'all', false);
})();
