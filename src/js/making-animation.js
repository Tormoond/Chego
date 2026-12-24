import { reducedMotionQuery } from './motion';

// On wide screens the section sticks and its steps change with the scroll.
// On small screens or with reduced motion it stays a plain list
const makingRef = document.querySelector('.js-making');
const stepRefs = [...document.querySelectorAll('.js-making-step')];
const wideScreenQuery = window.matchMedia(
  '(min-width: 1280px) and (min-height: 640px)'
);

if (makingRef && stepRefs.length > 0) {
  const showActiveStep = () => {
    const { top, height } = makingRef.getBoundingClientRect();
    const progress = -top / (height - window.innerHeight);
    const index = Math.floor(progress * stepRefs.length);
    const activeIndex = Math.min(Math.max(index, 0), stepRefs.length - 1);

    stepRefs.forEach((stepRef, i) => {
      stepRef.classList.toggle('is-active', i === activeIndex);
    });
  };

  const updateMode = () => {
    const isLive = wideScreenQuery.matches && !reducedMotionQuery.matches;
    makingRef.classList.toggle('is-live', isLive);

    if (isLive) {
      window.addEventListener('scroll', showActiveStep, { passive: true });
      showActiveStep();
    } else {
      window.removeEventListener('scroll', showActiveStep);
    }
  };

  wideScreenQuery.addEventListener('change', updateMode);
  reducedMotionQuery.addEventListener('change', updateMode);
  updateMode();
}
