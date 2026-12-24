import { reducedMotionQuery } from './motion';

// Elements below the first screen fade up once as they come into view
const STAGGER = 80;
const revealRefs = document.querySelectorAll('.js-reveal');

if ('IntersectionObserver' in window && !reducedMotionQuery.matches) {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(({ isIntersecting, target }) => {
        if (isIntersecting) {
          target.classList.add('is-revealing');
          target.classList.remove('is-hidden');
          observer.unobserve(target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px' }
  );

  revealRefs.forEach(revealRef => {
    if (revealRef.getBoundingClientRect().top < window.innerHeight) {
      return;
    }
    if (revealRef.matches('li')) {
      const index = [...revealRef.parentElement.children].indexOf(revealRef);
      revealRef.style.setProperty('--reveal-delay', `${index * STAGGER}ms`);
    }
    revealRef.classList.add('is-hidden');
    observer.observe(revealRef);
  });
}
