// The header takes the colours of the section that lies under it
const headerRef = document.querySelector('.js-header');
const themeColorRef = document.querySelector('meta[name="theme-color"]');
const sectionRefs = [...document.querySelectorAll('main > section')];

if (headerRef && sectionRefs.length > 0) {
  let isDark = headerRef.classList.contains('section-dark');
  let isQueued = false;

  const updateTone = () => {
    isQueued = false;
    const line = headerRef.offsetHeight / 2;
    const currentRef =
      sectionRefs.findLast(
        sectionRef => sectionRef.getBoundingClientRect().top <= line
      ) ?? sectionRefs[0];
    const isNextDark = currentRef.classList.contains('section-dark');

    if (isNextDark === isDark) {
      return;
    }
    isDark = isNextDark;
    headerRef.classList.toggle('section-dark', isDark);
    themeColorRef?.setAttribute('content', isDark ? '#4a3424' : '#f2ece3');
  };

  const queueUpdate = () => {
    if (!isQueued) {
      isQueued = true;
      requestAnimationFrame(updateTone);
    }
  };

  window.addEventListener('scroll', queueUpdate, { passive: true });
  window.addEventListener('resize', queueUpdate);
  updateTone();
}
