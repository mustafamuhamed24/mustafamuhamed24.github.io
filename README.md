# Mustafa Muhamed Khamis — portfolio

A one-page front-end portfolio in plain HTML, CSS and JavaScript, plus seven projects: three product builds, three demos and a storefront. No build step for the site itself: the Inter font is served from this folder, so it works on GitHub Pages exactly as it is. The storefront demo is the one exception: it is written in React, compiled with Vite, and its built output is committed so the site still deploys as plain files.

- Live site: <https://mustafamuhamed24.github.io/>
- Storefront: <https://mustafamuhamed24.github.io/projects/ecommerce/>
- Meridian (revenue workspace): <https://mustafamuhamed24.github.io/projects/saas-dashboard/>
- Markaz Haraka (Arabic booking): <https://mustafamuhamed24.github.io/projects/booking/>
- Daftar (cashier and stock): <https://mustafamuhamed24.github.io/projects/invoices/>
- CV: `assets/Mustafa-Muhamed-Khamis-Full-Stack-CV.pdf`

## Structure

```
index.html                       the portfolio page
assets/css/styles.css            site styles
assets/js/main.js                mobile menu + current year
assets/fonts/inter-var.woff2     Inter, latin subset (400–700)
assets/img/                      favicon, social preview, project thumbnails
assets/Mustafa-Muhamed-Khamis-Full-Stack-CV.pdf
projects/orders-dashboard/       demo 1: orders console (plain HTML, CSS, JS)
projects/tv-guide/               demo 2: IPTV-style guide (plain HTML, CSS, JS)
projects/ecommerce/              demo 3: storefront, built output (index.html, assets/)
projects/ecommerce/app/          React + Vite source for demo 3
projects/ecommerce/worker/       Cloudflare Worker API for demo 3 (D1, auth, orders)
projects/saas-dashboard/         Meridian revenue workspace, built output (index.html, assets/)
projects/saas-dashboard/app/     React + Vite source for Meridian
projects/booking/                Markaz Haraka booking system, built output (index.html, assets/)
projects/booking/app/            React + Vite source for Markaz Haraka
projects/invoices/               Daftar cashier app, built output (index.html, assets/)
projects/invoices/app/           React + Vite source for Daftar
projects/case-meridian.html      case study for Meridian
projects/case-booking.html       case study for Markaz Haraka
projects/case-invoices.html      case study for Daftar
.nojekyll                        keep GitHub Pages from running Jekyll
```

## Nile Market (storefront demo)

A full-stack storefront: product catalogue with search, filters, sorting, product pages with gallery and reviews, wishlist, a server-validated coupon, accounts with sessions, checkout and order tracking.

- **Front end:** React 18 + Vite, plain CSS, no UI framework. Built output in `projects/ecommerce/`.
- **API:** a Cloudflare Worker (`nile-market-api`) in plain JavaScript, no framework, no dependencies.
- **Database:** Cloudflare D1 (`nile-market-db`) with `users`, `sessions`, `orders`, `reviews` and `coupons`.

```
GET  /api/products            GET  /api/products/:id
GET  /api/products/:id/reviews   POST /api/products/:id/reviews
POST /api/auth/signup         POST /api/auth/login
GET  /api/auth/me             POST /api/auth/logout
GET  /api/orders              POST /api/orders
GET  /api/orders/:id          POST /api/orders/:id/status
POST /api/coupons/validate    GET  /api/health
```

Prices, stock, discounts and totals are always computed on the server from its own catalogue; the client cannot set a total. Passwords are PBKDF2-SHA256 hashes with a per-user salt, sessions are random 32-byte bearer tokens stored in D1.

The full write-up — request and response shapes for every endpoint, the database schema, the security model, the demo account, local development and deployment — is in [`projects/ecommerce/app/README.md`](projects/ecommerce/app/README.md). The worker has its own notes in [`projects/ecommerce/worker/README.md`](projects/ecommerce/worker/README.md).

Demo account: `demo@nilemarket.test` / `demo1234`. Coupon `NILE10` takes 10% off.

No real payments are taken anywhere on this site.

## Preview locally

```bash
python3 -m http.server 8000    # from this folder, then open http://localhost:8000
```

To work on the storefront source:

```bash
cd projects/ecommerce/app
npm install
npm run dev     # http://localhost:5173/projects/ecommerce/
npm run build   # writes index.html and assets/ into projects/ecommerce/
```

The Vite base path is `/projects/ecommerce/` (`app/vite.config.js`). Change it to `./` if the site is ever served from a different subfolder, then rebuild.

## Publishing

The site is served by GitHub Pages from the `main` branch, root folder, at `mustafamuhamed24.github.io`. Commit the built storefront along with the source, push to `main`, and Pages rebuilds in about half a minute.

The API is deployed separately:

```bash
cd projects/ecommerce/worker
npx wrangler d1 execute nile-market-db --remote --file=./schema.sql
npx wrangler d1 execute nile-market-db --remote --file=./seed.sql
npx wrangler deploy
```

## Editing the content

- Text, sections, links: `index.html`.
- Colours and layout: the custom properties at the top of `assets/css/styles.css`.
- Experience entries: the `<li class="job">` blocks in the Experience section.
- Project cards: the `<article class="project">` blocks; thumbnails live in `assets/img/`.

## Meridian (revenue workspace)

A workspace for a subscription team: sign-in with two roles, an overview built from the account records
(MRR, active accounts, churn, net revenue retention, twelve-month revenue, plan mix, won against lost),
an account book with search, filters, sorting and an editable detail panel, a team page with invites and
role changes, and settings with a CSV export.

- React 18 + Vite, plain CSS, SVG charts drawn by hand.
- Every figure is derived from the same account rows, so a plan change re-prices the overview.
- Dashboard sign-in: `yara@meridian.app` / `meridian2026`.

## Markaz Haraka (Arabic booking system)

A right-to-left booking system for a physiotherapy clinic: a four-step booking (service, slot, details,
confirm) with slots computed from working hours and existing bookings, a receipt with a booking code and
a calendar file, and a front-desk dashboard with today's numbers, tabs, search and per-row status changes.

- React 18 + Vite, plain CSS, Cairo self-hosted.
- Arabic weekday and month names, Latin phone numbers isolated so they keep their direction.
- Dashboard sign-in: `reception@haraka.clinic` / `haraka2026`.

## Daftar (cashier and stock app)

A till for a small shop: search an item by name or barcode, build the invoice with quantity steppers, a
discount and cash / card / wallet, then print the receipt or save it as a PDF. Saving an invoice drops the
stock of every line, the catalogue screen adds, edits and restocks items, and the daily report shows sales,
invoice count, average basket, estimated profit, a seven-day chart, the payment split and the best sellers.

- React 18 + Vite, plain CSS, Cairo self-hosted, print stylesheet for the receipt.
- Arabic right to left from the start; barcodes and phone numbers isolated so digits keep their direction.
- Owner sign-in: `saber@elnour.market` / `elnour2026`.
