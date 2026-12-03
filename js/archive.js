// Project filters shared by the home page and category pages.
(() => {
  const archive = document.querySelector('.archive');
  if (!archive) return;

  // History changes the address without loading a new document. Resolve local
  // links now so navigation and the favicon keep their original destinations.
  document.querySelectorAll('a[href], link[href]').forEach((element) => {
    const href = element.getAttribute('href');
    if (href && !/^(?:#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) {
      element.setAttribute('href', new URL(href, location.href).href);
    }
  });

  const cards = [...archive.querySelector('[data-grid]').querySelectorAll('.pcard')];
  const filters = [...archive.querySelectorAll('[data-filter]')];
  const otherWork = archive.querySelector('[data-only="others"]');
  const count = archive.querySelector('[data-count]');
  const status = archive.querySelector('[data-status]');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function showCategory(category, animate = true) {
    archive.dataset.active = category;
    let visibleCount = 0;

    cards.forEach((card) => {
      const visible = category === 'all' || card.dataset.category === category;
      card.style.display = visible ? 'block' : 'none';
      card.classList.remove('big', 'small');
      if (!visible) return;

      card.classList.add(visibleCount % 4 === 0 || visibleCount % 4 === 3 ? 'big' : 'small');
      if (animate && !reduceMotion) {
        card.classList.remove('enter');
        void card.offsetWidth; // Restart the reveal animation after changing filters.
        card.style.setProperty('--d', `${Math.min(visibleCount, 6) * 50}ms`);
        card.classList.add('enter');
      }
      visibleCount++;
    });

    if (otherWork) otherWork.hidden = category !== 'others';
    filters.forEach((link) => {
      if (link.dataset.filter === category) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    count.textContent = String(visibleCount).padStart(2, '0');
    const label = filters.find((link) => link.dataset.filter === category)?.textContent?.trim() ?? '';
    status.textContent = `Showing ${visibleCount} projects: ${label}`;
  }

  filters.forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      const category = link.dataset.filter;
      showCategory(category);
      try {
        history.pushState({ filter: category }, '', link.href);
      } catch {
        // Filtering also works when the browser restricts history on local files.
      }
    });
  });

  addEventListener('popstate', () => {
    const category = location.pathname.match(/\/category\/([^/]+)/);
    showCategory(category ? category[1] : 'all');
  });

  showCategory(archive.dataset.active || 'all', false);
})();
