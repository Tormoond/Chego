// A click on a piece in the collection selects it in the order form
const orderLinkRefs = document.querySelectorAll('.js-order-link');
const orderPieceRef = document.querySelector('.js-order-piece');

if (orderPieceRef) {
  orderLinkRefs.forEach(linkRef => {
    linkRef.addEventListener('click', () => {
      orderPieceRef.value = linkRef.dataset.piece;
      orderPieceRef.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
}
