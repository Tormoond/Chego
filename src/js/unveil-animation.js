import { reducedMotionQuery } from './motion';

// The photos of the collection are uncovered once, one after another.
// The class is added here, so without JavaScript everything stays visible
const unveilRefs = document.querySelectorAll('.js-unveil');

if ('IntersectionObserver' in window && !reducedMotionQuery.matches) {
  const observer = new IntersectionObserver(
    entries => {
      entries
        .filter(({ isIntersecting }) => isIntersecting)
        .forEach(({ target }, i) => {
          target.style.setProperty('--unveil-index', i);
          target.classList.remove('is-veiled');
          observer.unobserve(target);
        });
    },
    { threshold: 0.2 }
  );

  unveilRefs.forEach(unveilRef => {
    if (unveilRef.getBoundingClientRect().top > window.innerHeight) {
      unveilRef.classList.add('is-veiled');
      observer.observe(unveilRef);
    }
  });
}
