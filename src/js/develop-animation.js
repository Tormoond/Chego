import { reducedMotionQuery } from './motion';

// The photo comes up once like a print in the darkroom: pale and grey first,
// then its dark tones, then its colour
const KEYFRAMES = [
  {
    filter: 'grayscale(1) contrast(.55) brightness(1.32)',
    transform: 'scale(1.06)',
  },
  { filter: 'grayscale(.8) contrast(.82) brightness(1.14)', offset: 0.3 },
  { filter: 'grayscale(.35) contrast(.95) brightness(1.04)', offset: 0.62 },
  { filter: 'grayscale(0) contrast(1) brightness(1)', transform: 'none' },
];

const developRef = document.querySelector('.js-develop');
const imageRef = developRef?.querySelector('img');

if (
  imageRef &&
  'IntersectionObserver' in window &&
  !reducedMotionQuery.matches
) {
  const observer = new IntersectionObserver(
    async ([{ isIntersecting }]) => {
      if (!isIntersecting) {
        return;
      }
      observer.disconnect();
      // Wait for the picture; a failed one simply shows as it is
      await imageRef.decode().catch(() => {});
      imageRef.animate(KEYFRAMES, {
        duration: 1600,
        easing: 'cubic-bezier(.3, .2, .3, 1)',
      });
      developRef.classList.remove('is-waiting');
    },
    { threshold: 0.25 }
  );

  developRef.classList.add('is-waiting');
  observer.observe(developRef);
}
