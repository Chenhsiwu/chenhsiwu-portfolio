// Shared mobile navigation, loaded with defer on every page.
(() => {
  const header = document.querySelector('.site-header');
  const menuButton = header?.querySelector('.menu-btn');
  const mobileMenu = header?.querySelector('#mobile-menu');

  function setMenuOpen(isOpen) {
    if (!header || !menuButton || !mobileMenu) return;

    header.classList.toggle('open', isOpen);
    menuButton.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.hidden = !isOpen;
    document.documentElement.style.overflow = isOpen ? 'hidden' : '';
    if (isOpen) mobileMenu.querySelector('a')?.focus();
  }

  menuButton?.addEventListener('click', () => {
    setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header?.classList.contains('open')) {
      setMenuOpen(false);
      menuButton?.focus();
    }
  });

  matchMedia('(min-width: 1051px)').addEventListener('change', (event) => {
    if (event.matches) setMenuOpen(false);
  });
})();
