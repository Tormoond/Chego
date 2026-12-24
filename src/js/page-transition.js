// Between two pages the photo of a piece travels: from its card to its page,
// and back to the card. Browsers without page transitions just open the page
const PHOTO_NAME = 'piece-photo';

const photoRef = document.querySelector('.js-product-photo');
const pieceLinkRefs = [...document.querySelectorAll('.js-piece-link')];

const nameCard = (address, transition) => {
  const { pathname } = new URL(address);
  const linkRef = pieceLinkRefs.find(
    ({ href }) => new URL(href).pathname === pathname
  );
  const mediaRef = linkRef?.querySelector('.collection-media');
  if (!mediaRef) {
    return;
  }

  // One name can stand on one element only
  if (photoRef) {
    photoRef.style.viewTransitionName = 'none';
  }
  mediaRef.style.viewTransitionName = PHOTO_NAME;

  transition.finished
    .catch(() => {})
    .then(() => {
      mediaRef.style.viewTransitionName = '';
      if (photoRef) {
        photoRef.style.viewTransitionName = '';
      }
    });
};

window.addEventListener('pageswap', ({ viewTransition, activation }) => {
  if (viewTransition && activation?.navigationType !== 'traverse') {
    nameCard(activation.entry.url, viewTransition);
  }
});

window.addEventListener('pagereveal', ({ viewTransition }) => {
  const activation = window.navigation?.activation;
  if (
    viewTransition &&
    activation?.navigationType === 'traverse' &&
    activation.from?.url
  ) {
    nameCard(activation.from.url, viewTransition);
  }
});
