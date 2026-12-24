import { reducedMotionQuery } from './motion';

// On wide screens the section sticks and its steps change with the scroll:
// each photo is uncovered over the last one, and a line fills beside the steps.
// On small screens or with reduced motion it stays a plain list
const makingRef = document.querySelector('.js-making');
const stepRefs = [...document.querySelectorAll('.js-making-step')];
const wideScreenQuery = window.matchMedia(
  '(min-width: 1280px) and (min-height: 640px)'
);

if (makingRef && stepRefs.length > 0) {
  let isQueued = false;

  const showProgress = () => {
    isQueued = false;
    const { top, height } = makingRef.getBoundingClientRect();
    const passed = -top / (height - window.innerHeight);
    const progress = Math.min(Math.max(passed, 0), 1);
    const activeIndex = Math.min(
      Math.floor(progress * stepRefs.length),
      stepRefs.length - 1
    );

    makingRef.style.setProperty('--making-progress', progress.toFixed(4));
    stepRefs.forEach((stepRef, i) => {
      stepRef.classList.toggle('is-active', i === activeIndex);
      stepRef.classList.toggle('is-shown', i <= activeIndex);
    });
  };

  const queueProgress = () => {
    if (!isQueued) {
      isQueued = true;
      requestAnimationFrame(showProgress);
    }
  };

  const updateMode = () => {
    const isLive = wideScreenQuery.matches && !reducedMotionQuery.matches;
    makingRef.classList.toggle('is-live', isLive);

    if (isLive) {
      window.addEventListener('scroll', queueProgress, { passive: true });
      showProgress();
    } else {
      window.removeEventListener('scroll', queueProgress);
    }
  };

  wideScreenQuery.addEventListener('change', updateMode);
  reducedMotionQuery.addEventListener('change', updateMode);
  updateMode();
}
