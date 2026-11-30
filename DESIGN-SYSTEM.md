# TochkaBit — синее направление Plata

Референс композиции: https://bancoplata.mx/en, просмотр 30.11.2026 на desktop и mobile.

## Визуальная система

- Светлый фон #f7f8fb, белые панели, чёрный текст #111214, синий #2463ec.
- Полноэкранный синий hero; белая навигация поверх изображения.
- Типографика Onest Variable: заголовки 500, 64–84 px desktop / 40–46 px mobile.
- Широкие редакционные секции, большие свободные поля. Парные белые карточки вместо старой плотной bento-сетки.
- Скульптурный полированный металл с синими отражениями; без стеклянных подложек и декоративных мелких элементов.
- Одно светлое оформление. Сохранённые системные предпочтения dark не должны скрывать элементы интерфейса.

## Файлы

- `src/pages/HomePage.tsx` + `PlataHome.css` — новая главная.
- `src/plata-system.css` — финальные общие правила для шапки, подвала, форм и внутренних страниц. Подключается последним.
- `src/design-system.css` — базовые общие компоненты и токены; `plata-system.css` переопределяет их для нового направления.
- `src/components/ExchangeCalculator.tsx` — существующее поведение расчёта. Визуальные изменения не меняют финансовые правила.

При правках сначала меняйте общую систему, затем отдельный блок. Не возвращайте старые водяные фоны, разную типографику и локальные цветовые темы на отдельные страницы.

## Генерация иллюстраций

Встроенный image_gen. Изображения не заимствованы с Bancoplata.

1. `public/images/tochkabit/plata-hero-blue.webp`: premium fintech advertising product-mockup, seamless cobalt blue studio, monumental brushed-chrome Tether and Bitcoin coins on the right, cobalt ribbon, empty left half for HTML title; softbox reflections, no people, text, UI or watermark.
2. `public/images/tochkabit/plata-fee-coins.webp`: pale #f7f8fb studio, large silver Bitcoin/Tether coins cropped at the left and Tether/Ethereum at the right; empty centre for HTML percentage, soft shadows and blue reflections, no text, people, UI or watermark.

Сохранены исходные PNG, веб-версии оптимизированы в WebP. Логотип, заголовки и цифры на сайте остаются HTML/SVG, а не частью сгенерированной картинки.

## Продуктовые ограничения

Комиссия берётся из SERVICE_FEE_PERCENT. Сетевые комиссии и итог показываются отдельно. Обмен между разными сетями разрешён: каждая сторона должна соответствовать сети своего кошелька. Форма заявки, API, авторизация и денежная арифметика не заменены визуальными макетами.

## Calculator-first update

The blue hero contains one calculator next to the title, stacked immediately below the short title on mobile. No promotional pill appears before the title. Calculator uses a flat white surface, underline tabs, thin separators and blue action; financial logic is unchanged. Expanded currency menus escape the hero clipping boundary.

Functional cards use clean currency brand icons and official unmodified SBP assets, documented in public/assets/brands/SOURCES.md. The requested service differentiators are P2P-free exchange, quick online verification and official exchange under the service terms. No guaranteed review time, licensing status or protection from bank restrictions is claimed.

### SBP coin edit

`public/images/tochkabit/plata-fee-sbp.webp` replaces the fee-section image. Built-in image_gen precise-object-edit: replace only the emblem on the left rear Tether coin with the official multicoloured SBP symbol, projected onto the metal face; preserve foreground Bitcoin, right Tether/Ethereum, camera, pale background and empty centre. Reference: original image plus official SBP mark documented in brand SOURCES.md. Original asset retained.

SBP centering refinement: `plata-fee-sbp-centered.webp`, built-in image_gen local edit. Prompt: move only the left rear coin's SBP emblem down approximately 55px to centre on the complete face; keep size, colors, geometry, horizontal position and all other scene details. Original versions retained.

## Inner-page rollout

`src/pages/PlataPages.css` is loaded last, scoped to `.is-plata-page`, and excluded from admin. Blue editorial introductions, white panels, consistent headings, controls, focus states and status colours apply to buy/sell, business payments, support, partners, news/articles, service documents, login/register, all cabinet modules and exchange/verification/confirmation screens. Direction descriptions now sit below the calculator hero; monetary and submission handlers are unchanged.

Verification: public routes checked at 1280, 390 and 320 px. Cabinet routes and confirmation checked locally with synthetic user data; no live KYC or payment performed. The temporary local QA entry was removed before release. Public design preview keeps API writes blocked and registration disabled.
