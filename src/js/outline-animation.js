import { reducedMotionQuery } from './motion';

// "We keep its outline and leave the rest out": a line draws the outline of
// the two shells on an empty ground, then the gold comes up inside it
const outlineRef = document.querySelector('.js-outline');
const imageRef = outlineRef?.querySelector('img');

if (
  imageRef &&
  'IntersectionObserver' in window &&
  !reducedMotionQuery.matches &&
  outlineRef.getBoundingClientRect().top > window.innerHeight
) {
  const observer = new IntersectionObserver(
    async ([{ isIntersecting }]) => {
      if (!isIntersecting) {
        return;
      }
      observer.disconnect();
      // Wait for the picture; a failed one simply shows as it is
      await imageRef.decode().catch(() => {});
      outlineRef.classList.replace('is-waiting', 'is-drawing');
    },
    { threshold: 0.4 }
  );

  outlineRef.classList.add('is-waiting');
  observer.observe(outlineRef);
}
