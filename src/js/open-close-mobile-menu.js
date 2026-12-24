const headerRef = document.querySelector('.js-header');
const menuToggleRef = document.querySelector('.js-menu-toggle');

if (headerRef && menuToggleRef) {
  const isOpen = () => headerRef.classList.contains('is-open');

  const setOpen = open => {
    headerRef.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
    menuToggleRef.setAttribute('aria-expanded', String(open));
  };

  menuToggleRef.addEventListener('click', () => setOpen(!isOpen()));

  // A click on any link in the open menu closes it
  headerRef.addEventListener('click', event => {
    if (isOpen() && event.target.closest('a')) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      menuToggleRef.focus();
    }
  });

  window.matchMedia('(min-width: 1280px)').addEventListener('change', event => {
    if (event.matches) {
      setOpen(false);
    }
  });
}
