import fs from 'fs';

// Puts the facts of src/data/products.json into the pages:
//   {{price open-hoop}}                              one fact
//   <!-- pay open-hoop -->A<!-- else -->B<!-- /pay --> A when the piece can be
//                                                    paid for, B until then
// Facts that are missing are left out of the built site. In `npm run dev` they
// show as marked notes, so it is clear what is still to fill in
const DEFAULT_FILE = './src/data/products.json';

const REQUIRED = {
  price: 'price',
  deposit: 'deposit',
  payUrl: 'payment link',
};
const REQUIRED_SHARED = {
  currency: 'currency',
  leadTime: 'making time',
  returns: 'returns',
};
const FACTS = {
  purity: 'Gold',
  weight: 'Weight',
  dimensions: 'Size',
  stones: 'Stones',
};

const escapeHtml = value =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('"', '&quot;');

export default function productFacts() {
  const file = process.env.PRODUCTS_FILE || DEFAULT_FILE;
  let isDev = false;

  const render = html => {
    const { pieces, ...shared } = JSON.parse(fs.readFileSync(file, 'utf8'));

    const getPiece = slug => {
      if (!pieces[slug]) {
        throw new Error(`products.json has no piece "${slug}"`);
      }
      return pieces[slug];
    };
    const draft = text =>
      isDev ? `<mark class="draft">${escapeHtml(text)}</mark>` : '';
    const money = amount =>
      new Intl.NumberFormat('en', {
        style: 'currency',
        currency: shared.currency,
        maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      }).format(amount);
    const getMissing = piece => [
      ...Object.keys(REQUIRED)
        .filter(key => !piece[key])
        .map(key => REQUIRED[key]),
      ...Object.keys(REQUIRED_SHARED)
        .filter(key => !shared[key])
        .map(key => REQUIRED_SHARED[key]),
    ];

    const values = {
      price: ({ price }) =>
        price && shared.currency ? money(price) : 'Price on request',
      deposit: ({ deposit }) => money(deposit),
      balance: ({ price, deposit }) => money(price - deposit),
      payUrl: ({ payUrl }) => escapeHtml(payUrl),
      leadTime: () => escapeHtml(shared.leadTime),
      returns: () => escapeHtml(shared.returns),
      missing: piece => {
        const missing = getMissing(piece);
        return missing.length > 0
          ? draft(`To take payment, add: ${missing.join(', ')}`)
          : '';
      },
      facts: piece =>
        Object.entries(FACTS)
          .map(([key, label]) => {
            const value = piece[key] ? escapeHtml(piece[key]) : draft('to add');
            return value
              ? `<div class="product-fact"><dt>${label}</dt><dd>${value}</dd></div>`
              : '';
          })
          .join(''),
      personPhoto: ({ personPhoto }) =>
        personPhoto
          ? `<figure class="product-media product-media-person"><img class="product-img" src="./img/product/${escapeHtml(
              personPhoto
            )}" alt="The piece worn" fetchpriority="high" /></figure>`
          : draft('Photo on a person: to add. It will open the page'),
    };

    return html
      .replace(
        /<!-- pay ([\w-]+) -->([\s\S]*?)<!-- else -->([\s\S]*?)<!-- \/pay -->/g,
        (match, slug, ready, notReady) =>
          getMissing(getPiece(slug)).length === 0 ? ready : notReady
      )
      .replace(/\{\{(\w+) ([\w-]+)\}\}/g, (match, key, slug) => {
        if (!values[key]) {
          throw new Error(`Unknown product fact "${key}"`);
        }
        return values[key](getPiece(slug));
      });
  };

  return {
    name: 'product-facts',
    configResolved({ command }) {
      isDev = command === 'serve';
    },
    transformIndexHtml: { order: 'pre', handler: render },
  };
}
