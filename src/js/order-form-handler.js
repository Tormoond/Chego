const formRef = document.querySelector('.js-order-form');

if (formRef) {
  const statusRef = formRef.querySelector('.js-order-status');
  const submitRef = formRef.querySelector('.js-order-submit');
  const fieldRefs = [...formRef.querySelectorAll('[required]')];

  // The browser checks the fields, but the messages are our own
  formRef.noValidate = true;

  const validateField = fieldRef => {
    const isValid =
      !fieldRef.required ||
      (fieldRef.value.trim() !== '' && fieldRef.checkValidity());
    const errorRef = document.getElementById(
      fieldRef.getAttribute('aria-describedby')
    );

    if (isValid) {
      fieldRef.removeAttribute('aria-invalid');
    } else {
      fieldRef.setAttribute('aria-invalid', 'true');
    }
    if (errorRef) {
      errorRef.hidden = isValid;
    }

    return isValid;
  };

  const sendOrder = async endpoint => {
    submitRef.disabled = true;
    statusRef.textContent = 'Sending…';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(formRef),
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`Status ${response.status}`);
      }
      formRef.reset();
      statusRef.textContent =
        'Your order request is in. We reply with a price.';
    } catch {
      statusRef.textContent =
        'Not sent: the connection failed. Your words are still here; try again.';
    } finally {
      submitRef.disabled = false;
    }
  };

  // A field with an error is checked again as it is corrected
  fieldRefs.forEach(fieldRef => {
    const recheck = () => {
      if (fieldRef.getAttribute('aria-invalid') === 'true') {
        validateField(fieldRef);
      }
    };
    fieldRef.addEventListener('input', recheck);
    fieldRef.addEventListener('change', recheck);
  });

  formRef.addEventListener('submit', event => {
    const invalidRefs = fieldRefs.filter(fieldRef => !validateField(fieldRef));

    if (invalidRefs.length > 0) {
      event.preventDefault();
      statusRef.textContent =
        invalidRefs.length === 1
          ? '1 field to fix.'
          : `${invalidRefs.length} fields to fix.`;
      invalidRefs[0].focus();
      return;
    }

    statusRef.textContent = '';

    // Without data-endpoint the form opens the visitor's mail app (mailto:)
    const { endpoint } = formRef.dataset;
    if (endpoint) {
      event.preventDefault();
      sendOrder(endpoint);
    }
  });
}
