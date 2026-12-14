// Optional playroom: the main layout stays close to the original portfolio.
(() => {
  const dialog = document.querySelector('#project-playroom');
  if (!dialog) return;
  let opener = null;
  let previousOverflow = '';
  document.querySelectorAll('[data-open-playroom]').forEach((button) => {
    button.addEventListener('click', () => {
      opener = button;
      previousOverflow = document.documentElement.style.overflow;
      dialog.showModal();
      document.documentElement.style.overflow = 'hidden';
      dialog.querySelector('[data-playground]').dispatchEvent(new Event('playroom:open'));
    });
  });
  dialog.querySelector('[data-close-playroom]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = previousOverflow;
    opener?.focus();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
