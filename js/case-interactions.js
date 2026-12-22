// Full-size project images, using the existing images and native dialog behavior.
(() => {
  const dialog = document.querySelector('#image-viewer');
  const main = document.querySelector('main');
  if (!dialog || !main) return;
  const stage = dialog.querySelector('.image-viewer-stage');
  const picture = stage.querySelector('img');
  const caption = dialog.querySelector('.image-viewer-caption');
  const count = dialog.querySelector('.image-viewer-count');
  const status = dialog.querySelector('.image-viewer-status');
  const zoom = dialog.querySelector('[data-viewer-zoom]');
  const previous = dialog.querySelector('[data-viewer-previous]');
  const next = dialog.querySelector('[data-viewer-next]');
  const gallery = [];
  const indices = new Map();
  let active = 0;
  let opener;
  let previousOverflow = '';
  const imageUrl = url => /\.(?:png|jpe?g|webp|gif|avif|svg)(?:[?#]|$)/i.test(url);
  function sourceFor(image, anchor) {
    const url = new URL(anchor && imageUrl(anchor.href) ? anchor.href : image.getAttribute('src'), location.href);
    // The dialog can zoom: use the original asset instead of capping it at 2048px.
    if (url.hostname === 'framerusercontent.com') url.searchParams.delete('scale-down-to');
    return url.href;
  }
  function resetZoom() {
    stage.classList.remove('is-zoomed');
    zoom.setAttribute('aria-pressed', 'false');
    zoom.textContent = 'Zoom in';
    stage.scrollTop = 0;
    stage.scrollLeft = 0;
  }
  function show(index) {
    active = (index + gallery.length) % gallery.length;
    const item = gallery[active];
    resetZoom();
    status.textContent = 'Loading image…';
    status.hidden = false;
    picture.alt = item.alt;
    picture.src = item.src;
    caption.textContent = item.caption;
    count.textContent = `${active + 1} / ${gallery.length}`;
    previous.disabled = next.disabled = gallery.length < 2;
    if (picture.complete && picture.naturalWidth) status.hidden = true;
  }
  function open(index, trigger) {
    opener = trigger;
    previousOverflow = document.documentElement.style.overflow;
    show(index);
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
  }
  main.querySelectorAll('img[src]').forEach(image => {
    if (image.closest('.pager,[data-gallery-skip]')) return;
    const anchor = image.closest('a');
    if (anchor && !imageUrl(anchor.href)) return;
    const src = sourceFor(image, anchor);
    const key = new URL(src);
    key.searchParams.delete('scale-down-to');
    key.hash = '';
    let index = indices.get(key.href);
    if (index === undefined) {
      index = gallery.length;
      indices.set(key.href, index);
      const alt = image.alt.trim();
      const figureCaption = image.closest('figure')?.querySelector('figcaption')?.textContent.trim();
      gallery.push({src, alt, caption:figureCaption || alt || `Project image ${index + 1}`});
    }
    const trigger = anchor || image;
    trigger.dataset.enlargeImage = '';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', 'image-viewer');
    trigger.setAttribute('aria-label', `Enlarge image: ${image.alt.trim() || `project image ${index + 1}`}`);
    if (!anchor) {
      image.setAttribute('role', 'button');
      image.tabIndex = 0;
      image.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open(index, image);
        }
      });
    }
    trigger.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(index, trigger);
    });
  });
  picture.addEventListener('load', () => { status.hidden = true; });
  picture.addEventListener('error', () => {
    status.replaceChildren();
    const link = document.createElement('a');
    link.href = gallery[active].src;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Open the original image ↗';
    status.append(link);
    status.hidden = false;
  });
  previous.addEventListener('click', () => show(active - 1));
  next.addEventListener('click', () => show(active + 1));
  zoom.addEventListener('click', () => {
    const enlarged = stage.classList.toggle('is-zoomed');
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.textContent = enlarged ? 'Fit to screen' : 'Zoom in';
    stage.scrollTop = stage.scrollLeft = 0;
  });
  dialog.querySelector('[data-viewer-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (stage.classList.contains('is-zoomed')) {
      const direction = {ArrowLeft:[-100,0],ArrowRight:[100,0],ArrowUp:[0,-100],ArrowDown:[0,100]}[event.key];
      if (direction) {
        event.preventDefault();
        stage.scrollBy({left:direction[0],top:direction[1],behavior:'auto'});
      }
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(active + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = previousOverflow;
    opener?.focus({preventScroll:true});
  });
})();

// Keep the chapter navigation small, and follow the reader's position.
(() => {
  const nav = document.querySelector('.reading-nav');
  if (!nav) return;
  const rail = nav.querySelector('.reading-links');
  const menu = nav.querySelector('.reading-menu');
  const summary = menu.querySelector('summary');
  const links = [...rail.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1))));
  const header = document.querySelector('.site-header');
  let selected = -1;
  let queued = false;
  nav.hidden = false;
  document.body.classList.add('has-reading-nav');
  function positionMenu() {
    if (!menu.open) return;
    const rect = summary.getBoundingClientRect();
    const below = innerHeight - rect.bottom - 18;
    const above = rect.top - header.getBoundingClientRect().bottom - 18;
    const opensAbove = below < Math.min(320, rail.scrollHeight) && above > below;
    menu.dataset.side = opensAbove ? 'above' : 'below';
    rail.style.maxHeight = `${Math.max(80,Math.min(420,opensAbove ? above : below))}px`;
  }
  function update() {
    queued = false;
    const offset = header.getBoundingClientRect().height + nav.getBoundingClientRect().height + 24;
    document.documentElement.style.setProperty('--reading-offset', `${offset}px`);
    positionMenu();
    const readingLine = offset + Math.min(120, innerHeight * .15);
    let index = 0;
    sections.forEach((section, i) => { if (section.getBoundingClientRect().top <= readingLine) index = i; });
    if (index === selected) return;
    selected = index;
    links.forEach((link, i) => i === index ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
    const link = links[index];
    const title = link.querySelector('span:last-child').textContent;
    const number = String(index + 1).padStart(2,'0');
    nav.querySelector('.reading-current').textContent = title;
    nav.querySelector('.reading-current-index').textContent = number;
    summary.setAttribute('aria-label',`Contents: ${number} ${title}`);
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  links.forEach(link => link.addEventListener('click', () => {
    menu.open = false;
    summary.focus({preventScroll:true});
  }));
  menu.addEventListener('toggle', () => {
    if (menu.open && selected >= 0) {
      positionMenu();
      rail.scrollTop = Math.max(0, links[selected].offsetTop - rail.clientHeight / 2);
    }
  });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      event.preventDefault();
      menu.open = false;
      summary.focus({preventScroll:true});
    }
  });
  document.addEventListener('click', event => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
  new ResizeObserver(schedule).observe(nav);
  update();
})();
