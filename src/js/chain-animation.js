import { reducedMotionQuery } from './motion';

// The chain over the ruler: it hangs from two points as wide as a neck and gets
// longer with the chosen length, in true proportion. It swings a little when
// the length is pulled, the way a chain does, and then rests
const NECK_WIDTH = 14; // cm between the two points; the rest of the chain hangs
const SHORTEST = 35;
const POINTS = 60;
const FRINGE_REACH = 4; // cm to each side; higher up the drops would overlap
const STEP = 1 / 120; // seconds
const MAX_SWAY = 0.2;

const chainRef = document.querySelector('.js-chain');
const lineRef = chainRef?.querySelector('.js-chain-line');
const pendantRef = chainRef?.querySelector('.js-chain-pendant');
const fringeRef = chainRef?.querySelector('.js-chain-fringe');

// A hanging chain is a catenary: find the one with this length and width
const getCurve = hanging => {
  let low = 0.001;
  let high = 10;
  for (let i = 0; i < 40; i += 1) {
    const middle = (low + high) / 2;
    if (Math.sinh(middle) / middle < hanging / NECK_WIDTH) {
      low = middle;
    } else {
      high = middle;
    }
  }
  const c = NECK_WIDTH / 2 / low;
  const depth = c * (Math.cosh(low) - 1);

  return {
    depth,
    // The point this far along the chain from its lowest point
    at: along => [
      c * Math.asinh(along / c),
      depth - (Math.sqrt(c * c + along * along) - c),
    ],
  };
};

// length: cm; sway: lean of the chain; tilt: lean of what hangs on it
const state = { length: SHORTEST, speed: 0, sway: 0, swaySpeed: 0, tilt: 0 };
let target = SHORTEST;
let isVisible = false;
let frame = null;
let lastTime = 0;
let rest = 0;

const draw = () => {
  const { length, sway, tilt } = state;
  const hanging = length - NECK_WIDTH;
  const { depth, at } = getCurve(hanging);
  const place = along => {
    const [x, y] = at(along);
    return [x + sway * y, y];
  };

  let path = '';
  for (let i = 0; i <= POINTS; i += 1) {
    const [x, y] = place((i / POINTS - 0.5) * hanging);
    path += `${i ? 'L' : 'M'}${x.toFixed(3)} ${y.toFixed(3)}`;
  }
  lineRef.setAttribute('d', path);

  if (pendantRef) {
    const degrees = (-Math.atan(tilt) * 180) / Math.PI;
    pendantRef.setAttribute(
      'transform',
      `translate(${sway * depth} ${depth}) rotate(${degrees})`
    );
  }

  if (fringeRef) {
    let drops = '';
    for (let along = 0; along <= FRINGE_REACH; along += 1) {
      (along ? [along, -along] : [0]).forEach(position => {
        const [x, y] = place(position);
        drops += `M${(x + tilt * 0.4).toFixed(3)} ${(y + 0.55).toFixed(3)}`;
        drops += `l${(tilt * 0.8).toFixed(3)} 0.8`;
      });
    }
    fringeRef.setAttribute('d', drops);
  }
};

const move = () => {
  const { depth } = getCurve(state.length - NECK_WIDTH);
  // A long chain swings slower than a short one
  const pace = 0.8 * Math.sqrt(981 / Math.max(depth, 4));

  state.speed += (190 * (target - state.length) - 24 * state.speed) * STEP;
  state.length += state.speed * STEP;
  state.swaySpeed +=
    (-pace * pace * state.sway - 0.44 * pace * state.swaySpeed) * STEP;
  state.sway += state.swaySpeed * STEP;
  state.sway = Math.min(Math.max(state.sway, -MAX_SWAY), MAX_SWAY);
  // What hangs on the chain follows a moment later
  state.tilt += (state.sway * 1.6 - state.tilt) * 9 * STEP;
};

const isResting = () =>
  Math.abs(target - state.length) < 0.01 &&
  Math.abs(state.speed) < 0.05 &&
  Math.abs(state.sway) < 0.001 &&
  Math.abs(state.swaySpeed) < 0.005 &&
  Math.abs(state.tilt) < 0.002;

const settle = () => {
  cancelAnimationFrame(frame);
  frame = null;
  Object.assign(state, {
    length: target,
    speed: 0,
    sway: 0,
    swaySpeed: 0,
    tilt: 0,
  });
  draw();
};

const tick = time => {
  // After a pause in the frames go on from where the chain was
  rest += Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;
  while (rest >= STEP) {
    move();
    rest -= STEP;
  }
  if (isResting()) {
    settle();
    return;
  }
  draw();
  frame = requestAnimationFrame(tick);
};

const start = () => {
  if (frame === null) {
    lastTime = performance.now();
    rest = 0;
    frame = requestAnimationFrame(tick);
  }
};

let isLetDown = false;

export const showChain = length => {
  if (!chainRef || length === target) {
    return;
  }
  const pull = length - target;
  target = length;

  if (reducedMotionQuery.matches || (isLetDown && !isVisible)) {
    settle();
  } else if (isVisible) {
    state.swaySpeed += Math.min(Math.max(pull * 0.12, -1.2), 1.2);
    start();
  }
};

if (chainRef) {
  draw();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        isVisible = isIntersecting;
        if (!isIntersecting) {
          if (isLetDown) {
            settle();
          }
          return;
        }
        // The first time it is let down to its length in front of the visitor
        if (!isLetDown && !reducedMotionQuery.matches) {
          state.swaySpeed = 0.7;
          start();
        }
        isLetDown = true;
      },
      { threshold: 0.35 }
    );
    observer.observe(chainRef);
  } else {
    isLetDown = true;
  }
}
