# chego jewelry

Сайт ювелірного бренду chego: головна сторінка (`src/index.html`), чотири
сторінки виробів (`src/open-hoop.html` та інші) і сторінка авторів фотографій
(`src/credits.html`). Vite, HTML partials, чистий CSS і
JavaScript. Правила структури описані в [structure.md](structure.md).

## Команди

```bash
npm install       # встановити залежності
npm run dev       # локальний сервер розробки
npm run build     # збірка в dist/
npm run preview   # перегляд зібраної версії
```

## Дані виробів

Ціни та характеристики лежать в одному файлі: `src/data/products.json`.

Спільні для всіх виробів:

- `currency`: код валюти, наприклад `EUR` або `UAH`.
- `leadTime`: час виготовлення; стає в речення «It takes …».
- `returns`: одне-два речення про відправлення й повернення.

Для кожного виробу:

- `price`, `deposit`: числа без лапок. Залишок рахується сам.
- `payUrl`: посилання на сторінку оплати завдатку.
- `personPhoto`: назва файлу з `src/img/product/`; це фото відкриє сторінку.
- `purity`, `weight`, `dimensions`, `stones`: проба, вага, розмір, камені.

Кнопка оплати з'являється, коли заповнені всі три спільні поля та `price`,
`deposit` і `payUrl` виробу. До того кнопка веде до форми замовлення. Порожні
поля видно лаймовими позначками в `npm run dev`; у зібраний сайт вони не
потрапляють.

Посилання на оплату отримує `client_reference_id` з виробом і довжиною
(`leaf-pendant-48cm`). Так його читають Stripe Payment Links; для іншого
сервісу змініть назву в `src/js/product-handler.js`. Адреси повернення:
`leaf-pendant.html?payment=success` і `leaf-pendant.html?payment=failed`.

## Перед публікацією

- `src/partials/order.html`: вписати адресу сервісу форм у `data-endpoint` і
  справжню пошту замість `hello@chego.example` (вона є також у `footer.html` і
  `product.html`).
- Заповнити `src/data/products.json` і перевірити одну справжню оплату.
- Усі сторінки в `src/*.html`: повна адреса в `og:image` та
  `rel="canonical"`, коли буде домен.
- Замінити тимчасові фотографії з Wikimedia Commons на власні.
