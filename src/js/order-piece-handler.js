// Shows the chosen piece in the order form. A product page sends its piece and
// length in the address: ./index.html?piece=leaf-pendant&size=45#order
const EARRINGS = ['open-hoop', 'pearl-earrings'];

const pieceLinkRefs = [...document.querySelectorAll('.js-piece-link')];
const orderPieceRef = document.querySelector('.js-order-piece');
const orderSizeRef = document.querySelector('.js-order-size');
const sizeOptionalRef = document.querySelector('.js-order-size-optional');
const previewRef = document.querySelector('.js-order-preview');
const previewMediaRef = document.querySelector('.js-order-preview-media');
const previewNameRef = document.querySelector('.js-order-preview-name');
const previewPriceRef = document.querySelector('.js-order-preview-price');

if (orderPieceRef && orderSizeRef && previewRef) {
  const showPiece = () => {
    const linkRef = pieceLinkRefs.find(
      ({ dataset }) => dataset.piece === orderPieceRef.value
    );
    const isEarrings = EARRINGS.includes(linkRef?.dataset.slug);

    // Earrings have no length to send
    orderSizeRef.required = !isEarrings;
    sizeOptionalRef.hidden = !isEarrings;
    orderSizeRef.dispatchEvent(new Event('change'));

    previewRef.hidden = !linkRef;
    if (!linkRef || previewNameRef.textContent === linkRef.dataset.piece) {
      return;
    }

    const pictureRef = linkRef.querySelector('picture').cloneNode(true);
    const imageRef = pictureRef.querySelector('img');
    imageRef.loading = 'eager';
    imageRef.alt = '';
    previewMediaRef.replaceChildren(pictureRef);
    previewNameRef.textContent = linkRef.dataset.piece;
    previewPriceRef.textContent =
      linkRef.querySelector('.collection-price').textContent;
  };

  orderPieceRef.addEventListener('change', showPiece);
  orderPieceRef.form.addEventListener('reset', () => {
    // The fields are cleared right after this event
    setTimeout(showPiece);
  });

  const params = new URLSearchParams(window.location.search);
  const requestedRef = pieceLinkRefs.find(
    ({ dataset }) => dataset.slug === params.get('piece')
  );
  if (requestedRef) {
    orderPieceRef.value = requestedRef.dataset.piece;
    if (/^\d{2}$/.test(params.get('size'))) {
      orderSizeRef.value = `${params.get('size')} cm`;
    }
  }

  // The browser may also restore the chosen piece after a reload
  showPiece();
}
