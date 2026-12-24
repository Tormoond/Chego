# chego jewelry

Сайт ювелірного бренду chego: головна сторінка (`src/index.html`) і сторінка
авторів фотографій (`src/credits.html`). Vite, HTML partials, чистий CSS і
JavaScript. Правила структури описані в [structure.md](structure.md).

## Команди

```bash
npm install       # встановити залежності
npm run dev       # локальний сервер розробки
npm run build     # збірка в dist/
npm run preview   # перегляд зібраної версії
```

## Перед публікацією

- `src/partials/order.html`: вписати адресу сервісу форм у `data-endpoint` і
  справжню пошту замість `hello@chego.example` (вона є також у `footer.html`).
- `src/index.html` і `src/credits.html`: повна адреса в `og:image` та
  `rel="canonical"`, коли буде домен.
- Замінити тимчасові фотографії з Wikimedia Commons на власні.
