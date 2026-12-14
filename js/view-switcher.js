// Change the existing project layout without duplicating projects or links.
(() => {
  const archive = document.querySelector('.original-archive');
  const toolbar = archive?.querySelector('.work-toolbar');
  if (!toolbar) return;
  const buttons = [...toolbar.querySelectorAll('[data-project-view]')];
  const preferenceKey = 'portfolio-project-view';
  function setView(view, remember = false) {
    view = view === 'overview' ? 'overview' : 'large';
    archive.dataset.view = view;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.projectView === view)));
    if (remember) {
      try { localStorage.setItem(preferenceKey, view); } catch { /* The switch also works without storage. */ }
    }
  }
  let saved = 'large';
  try { saved = localStorage.getItem(preferenceKey) || 'large'; } catch { /* Use large cards by default. */ }
  setView(saved);
  toolbar.hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => {
    if (archive.dataset.view === button.dataset.projectView) return;
    setView(button.dataset.projectView, true);
    toolbar.scrollIntoView({behavior:'auto', block:'start'});
  }));
})();
