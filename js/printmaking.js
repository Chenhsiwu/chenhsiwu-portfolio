// Manual, swipeable artwork slides. Related lighthouse impressions share a slide.
(() => {
  const carousel = document.querySelector('[data-print-carousel]');
  if (!carousel) return;
  const track = carousel.querySelector('[data-print-track]');
  const slides = [...track.querySelectorAll('[data-print-slide]')];
  const previous = carousel.querySelector('[data-print-previous]');
  const next = carousel.querySelector('[data-print-next]');
  const choices = [...carousel.querySelectorAll('[data-print-goto]')];
  const title = carousel.querySelector('[data-print-title]');
  const medium = carousel.querySelector('[data-print-medium]');
  const count = carousel.querySelector('[data-print-count]');
  const details = document.querySelector('.printmaking-case .case-head');
  const detailTitle = details?.querySelector('h1');
  const detailSummary = details?.querySelector('.project-summary');
  const detailDescription = details?.querySelector('.intro');
  const detailMedium = [...(details?.querySelectorAll('.project-fact') || [])].find(fact => fact.querySelector('dt')?.textContent.trim() === 'Medium')?.querySelector('dd');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0, frame = 0, layoutWidth = track.clientWidth, requested = null;
  function updateDetails() {
    const slide = slides[active];
    const variant = slide.querySelector('[data-print-variant][aria-pressed="true"]');
    if (detailTitle) detailTitle.textContent = slide.dataset.title;
    if (detailSummary) detailSummary.textContent = slide.dataset.summary;
    if (detailDescription) detailDescription.textContent = variant?.dataset.description || slide.dataset.description;
    if (detailMedium) detailMedium.textContent = slide.dataset.medium;
  }
  function update(index) {
    active = Math.max(0, Math.min(slides.length - 1, index));
    title.textContent = slides[active].dataset.title;
    medium.textContent = slides[active].dataset.medium;
    count.textContent = `${String(active + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    previous.disabled = active === 0;
    next.disabled = active === slides.length - 1;
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
    slides.forEach((slide, i) => slide.inert = i !== active);
    updateDetails();
  }
  function go(index) {
    index = Math.max(0, Math.min(slides.length - 1, index));
    requested = index;
    update(index);
    track.scrollTo({left:index * track.clientWidth, behavior:motion.matches ? 'instant' : 'smooth'});
  }
  previous.addEventListener('click', () => go(active - 1));
  next.addEventListener('click', () => go(active + 1));
  choices.forEach(button => button.addEventListener('click', () => go(Number(button.dataset.printGoto))));
  track.addEventListener('scroll', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (track.clientWidth !== layoutWidth) return;
      if (requested !== null && Math.abs(track.scrollLeft - requested * layoutWidth) > 1) return;
      requested = null;
      update(Math.round(track.scrollLeft / layoutWidth));
    });
  }, {passive:true});
  carousel.addEventListener('keydown', event => {
    if (event.target.closest('[data-print-variant]')) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      go(active + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  const variants = [...carousel.querySelectorAll('[data-print-variant]')];
  variants.forEach(button => button.addEventListener('click', () => {
    variants.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    carousel.querySelectorAll('[data-print-impression]').forEach(figure => figure.hidden = figure.dataset.printImpression !== button.dataset.printVariant);
    updateDetails();
  }));
  ['pointerdown', 'touchstart', 'wheel'].forEach(type => track.addEventListener(type, () => requested = null, {passive:true}));
  new ResizeObserver(() => {
    if (track.clientWidth === layoutWidth) return;
    layoutWidth = track.clientWidth;
    requested = null;
    track.scrollTo({left:active * layoutWidth, behavior:'instant'});
  }).observe(track);
  carousel.querySelectorAll('[data-print-control]').forEach(control => control.hidden = false);
  update(0);
})();
