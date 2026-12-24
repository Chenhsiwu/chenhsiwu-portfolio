// Native image dialog for the small visual studies in category archives.
(() => {
  const dialog = document.querySelector('#study-viewer');
  if (!dialog) return;
  const image = dialog.querySelector('img');
  const title = dialog.querySelector('h2');
  const status = dialog.querySelector('[role="status"]');
  const description = dialog.querySelector('.study-viewer-description');
  let opener, overflow;
  document.querySelectorAll('[data-study-image]').forEach(button => button.addEventListener('click', () => {
    opener = button;
    const figure = button.closest('figure');
    title.textContent = figure.querySelector('.study-title').firstChild.textContent;
    description.textContent = figure.querySelector('.study-description')?.textContent || '';
    description.hidden = !description.textContent;
    if (description.hidden) dialog.removeAttribute('aria-describedby');
    else dialog.setAttribute('aria-describedby', description.id);
    image.alt = button.querySelector('img').alt;
    status.textContent = 'Loading image…';
    status.hidden = false;
    image.src = button.dataset.studyImage;
    overflow = document.documentElement.style.overflow;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    if (image.complete && image.naturalWidth) status.hidden = true;
  }));
  image.addEventListener('load', () => status.hidden = true);
  image.addEventListener('error', () => status.textContent = 'The image could not load. Please try again.');
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }});
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = overflow;
    opener?.focus();
  });
})();
