import { showChain } from './chain-animation';

// The product page: the chain length, the button and what comes back from the
// payment service
const productRef = document.querySelector('.js-product');

if (productRef) {
  const { slug, kind } = productRef.dataset;
  const buyRef = productRef.querySelector('.js-product-buy');
  const messageRef = productRef.querySelector('.js-product-message');
  const lengthRef = productRef.querySelector('.js-length');
  const inputRef = productRef.querySelector('.js-length-input');
  const errorRef = document.getElementById('product-length-error');
  const rulerRef = document.querySelector('.js-ruler');
  const rulerInputRef = document.querySelector('.js-ruler-input');
  const rulerValueRef = document.querySelector('.js-ruler-value');
  const hasLength = kind !== 'earrings';
  const storageKey = `chego-length-${slug}`;

  const isLengthValid = () => inputRef.value !== '' && inputRef.checkValidity();

  const showError = isShown => {
    errorRef.hidden = !isShown;
    inputRef.toggleAttribute('aria-invalid', isShown);
    if (isShown) {
      inputRef.setAttribute('aria-invalid', 'true');
    }
  };

  const showRuler = () => {
    const { min, max, value } = rulerInputRef;
    const isSet = isLengthValid();

    rulerRef.classList.toggle('is-set', isSet);
    rulerRef.style.setProperty(
      '--ruler-position',
      (value - min) / (max - min)
    );
    if (isSet) {
      rulerValueRef.textContent = `${value} cm`;
    }
    showChain(Number(value));
  };

  if (hasLength) {
    lengthRef.hidden = false;
    inputRef.value = sessionStorage.getItem(storageKey) ?? '';

    const syncFromInput = () => {
      if (isLengthValid()) {
        rulerInputRef.value = inputRef.value;
        sessionStorage.setItem(storageKey, inputRef.value);
        showError(false);
      }
      showRuler();
    };

    inputRef.addEventListener('input', syncFromInput);
    inputRef.addEventListener('change', () => {
      if (inputRef.value !== '') {
        showError(!isLengthValid());
      }
    });
    rulerInputRef.addEventListener('input', () => {
      inputRef.value = rulerInputRef.value;
      syncFromInput();
    });

    rulerRef.hidden = false;
    syncFromInput();

    // Back from the ruler: the field lights up once it is in view, so it is
    // clear that the length came along
    const confirmObserver = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (isIntersecting) {
          confirmObserver.disconnect();
          inputRef.classList.add('is-confirmed');
        }
      },
      { threshold: 1 }
    );
    document.querySelector('.js-ruler-done').addEventListener('click', () => {
      if (isLengthValid()) {
        inputRef.classList.remove('is-confirmed');
        confirmObserver.observe(inputRef);
      }
    });
    inputRef.addEventListener('animationend', () => {
      inputRef.classList.remove('is-confirmed');
    });
  }

  // The link of the button, or null while the length is missing
  const getAddress = () => {
    const url = new URL(buyRef.href);
    if (!hasLength) {
      return url;
    }
    if (!isLengthValid()) {
      return null;
    }
    // Stripe shows client_reference_id beside the payment; another service may
    // need another name here
    const name =
      buyRef.dataset.mode === 'pay' ? 'client_reference_id' : 'size';
    const value =
      buyRef.dataset.mode === 'pay'
        ? `${slug}-${inputRef.value}cm`
        : inputRef.value;
    url.searchParams.set(name, value);
    return url;
  };

  // The payment page belongs to another site and takes a moment to answer
  const barBuyRef = productRef.querySelector('.js-product-bar-buy');
  const buttonRefs = [buyRef, barBuyRef];
  const labels = buttonRefs.map(ref => ref.textContent);

  const setLeaving = isLeaving => {
    buttonRefs.forEach((ref, i) => {
      ref.classList.toggle('is-leaving', isLeaving);
      ref.textContent = isLeaving ? 'Opening payment' : labels[i];
    });
  };

  // The browser may bring the page back just as it was left
  window.addEventListener('pageshow', ({ persisted }) => {
    if (persisted) {
      setLeaving(false);
    }
  });

  const buy = () => {
    const url = getAddress();
    if (url) {
      if (buyRef.dataset.mode === 'pay') {
        setLeaving(true);
      }
      window.location.assign(url);
      return;
    }
    showError(true);
    lengthRef.scrollIntoView({ block: 'center' });
    inputRef.focus({ preventScroll: true });
  };

  buyRef.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    buy();
  });

  // The bar at the foot of a phone screen
  const barRef = productRef.querySelector('.js-product-bar');
  const actionRef = productRef.querySelector('.js-product-action');
  const moreRef = document.querySelector('.js-more');

  barBuyRef.addEventListener('click', buy);

  if ('IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ isIntersecting, target }) => {
        visible[isIntersecting ? 'add' : 'delete'](target);
      });
      const isPast = moreRef.getBoundingClientRect().bottom < 0;
      const isShown = visible.size === 0 && !isPast;
      barRef.classList.toggle('is-shown', isShown);
      barRef.inert = !isShown;
    });
    [actionRef, moreRef].forEach(ref => observer.observe(ref));
  }

  // The payment service sends the visitor back to ?payment=success or
  // ?payment=failed. The seller checks the payment in the service itself
  const MESSAGES = {
    success:
      'Thank you, the payment is done. The receipt is in your email, and we write to you when the piece is ready.',
    failed:
      'The payment did not go through and nothing was charged. Your choice is still here; try again.',
  };
  const payment = new URLSearchParams(window.location.search).get('payment');

  if (buyRef.dataset.mode === 'pay' && Object.hasOwn(MESSAGES, payment ?? '')) {
    messageRef.textContent = MESSAGES[payment];
    messageRef.classList.toggle('is-error', payment === 'failed');
    messageRef.hidden = false;
    messageRef.focus();
    if (payment === 'success') {
      sessionStorage.removeItem(storageKey);
    }
  }
}
