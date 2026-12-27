# Nile Market — storefront

A full-stack storefront demo: a React front end served as static files from GitHub Pages, talking to a Cloudflare Worker REST API with a D1 database behind it.

Live: <https://mustafamuhamed24.github.io/projects/ecommerce/>
API: <https://nile-market-api.hallaha-app.workers.dev>

Demo account: `demo@nilemarket.test` / `demo1234` — the sign-in screen has a "Try the demo account" button that fills it in. Coupon `NILE10` takes 10% off.

No real payments are taken.

## What it does

**Catalogue.** 13 products in 4 categories, priced in Egyptian pounds. Search with keyboard-navigable suggestions, category chips, filters for price, rating and stock, six sort orders, skeleton loaders while the API answers, and an empty state that offers to clear the filters.

**Product pages.** Gallery with three views per product, stock state, delivery estimate, specification list, related products, and reviews read from and written to the database (one review per signed-in account per product).

**Wishlist.** Saved products kept in the browser and counted in the header.

**Accounts.** Sign up or sign in, session persisted in `localStorage` as a bearer token, "my orders" page, order detail with a four-step status timeline that advances one step at a time.

**Checkout.** Requires a signed-in account. Delivery details with per-field validation, Egyptian governorate list, coupon field that asks the server whether the code is real, cash-on-delivery or card, and an order confirmation with the number the server assigned.

**Behaviour.** Toasts for cart and account actions, an offline note when the API cannot be reached, the catalogue falls back to a bundled copy so the page never renders empty, and the cart survives a reload.

## Stack

| Layer | Choice |
| --- | --- |
| Front end | React 18, Vite 5, plain CSS (no UI framework, no CSS-in-JS) |
| API | Cloudflare Worker, plain JavaScript, no framework, no dependencies |
| Database | Cloudflare D1 (SQLite) — `nile-market-db` |
| Hashing | WebCrypto PBKDF2-SHA256, 100,000 iterations, per-user salt |
| Hosting | GitHub Pages for the front end, `workers.dev` for the API |

## Project structure

```
projects/ecommerce/
├── index.html              built page (committed — this is what Pages serves)
├── assets/                 built JS and CSS (committed)
├── app/                    this folder: the React source
│   ├── src/
│   │   ├── App.jsx         routing between views, state, data loading
│   │   ├── components/     Header, Toolbar, ProductGrid, ProductCard, ProductDetail,
│   │   │                   CartDrawer, Checkout, Confirmation, Auth, Orders,
│   │   │                   OrderDetail, Wishlist, Toasts, ProductArt, Rating
│   │   ├── lib/            api.js (fetch wrapper + endpoints), cart.js, wishlist.js, format.js
│   │   ├── data/           products.js — bundled fallback catalogue
│   │   └── styles.css      all styling, design tokens at the top
│   ├── vite.config.js      base: "/projects/ecommerce/"
│   └── package.json
└── worker/                 the Cloudflare Worker API (see its own README)
    ├── src/index.js        router and handlers
    ├── src/products.js     the catalogue — the server's source of truth for prices and stock
    ├── schema.sql          D1 tables
    ├── seed.sql            demo account
    └── migrate-2.sql       reviews and coupons tables
```

Views are not separate routes: the app switches between store, product, checkout, confirmation, orders, order detail and wishlist in one page, which keeps every path working on GitHub Pages without a rewrite rule.

## API

Base URL: `https://nile-market-api.hallaha-app.workers.dev`. All responses are JSON. Errors answer with `{ "error": "<code>", "message": "<text>", "fields": { ... } }`, where `fields` is present on validation failures (`422`) and is keyed by form field.

### `GET /api/products`

```json
{
  "count": 13,
  "categories": ["Electronics", "Home & Kitchen", "Fashion", "Fitness"],
  "shipping": { "freeFrom": 1500, "fee": 60, "currency": "EGP" },
  "products": [
    {
      "id": "aurel-headphones",
      "name": "Aurel Wireless Headphones",
      "category": "Electronics",
      "price": 3250,
      "wasPrice": 3800,
      "rating": 4.6,
      "reviews": 214,
      "stock": 12,
      "blurb": "…",
      "description": "…",
      "features": ["…"]
    }
  ]
}
```

### `GET /api/products/:id`

`200` with `{ "product": { … } }`, or `404 not_found`.

### `GET /api/products/:id/reviews`

`200` with the newest 30 reviews and an average:

```json
{ "count": 2, "average": 4.5, "reviews": [ { "id": "…", "name": "Demo Shopper", "rating": 5, "body": "…", "createdAt": "2026-12-27T…" } ] }
```

### `POST /api/products/:id/reviews`

Signed in. Body `{ "rating": 1-5, "body": "up to 600 characters" }`. `201` with `{ "review": { … } }`. `422` with `fields.rating` or `fields.body` when invalid, `409 already_reviewed` if this account has already reviewed the product.

### `POST /api/auth/signup`

Body `{ "name": "…", "email": "…", "password": "…" }`. `201`:

```json
{ "user": { "id": "…", "email": "…", "name": "…", "createdAt": "…" }, "token": "…", "expiresAt": "…" }
```

`409 email_taken` if the address is in use, `422` with `fields` for a missing name, an invalid address or a password under 8 characters.

### `POST /api/auth/login`

Body `{ "email": "…", "password": "…" }`. `200` with the same shape as signup. `401 invalid_credentials` — the same answer whether the address or the password was wrong.

### `GET /api/auth/me`

Header `Authorization: Bearer <token>`. `200` with `{ "user": { … } }`, `401 unauthorized` when the token is missing or expired.

### `POST /api/auth/logout`

Header `Authorization: Bearer <token>`. `200` with `{ "ok": true }` and the session row deleted.

### `GET /api/orders`

Signed in. `200` with `{ "count": 2, "orders": [ … ] }`, newest first. An order looks like:

```json
{
  "id": "…",
  "number": "NM-5396-4235",
  "status": "received",
  "createdAt": "2026-12-27T…",
  "payment": "cod",
  "subtotal": 3250,
  "discount": 325,
  "coupon": "NILE10",
  "shipping": 0,
  "total": 2925,
  "itemCount": 1,
  "items": [ { "id": "aurel-headphones", "name": "…", "price": 3250, "qty": 1, "lineTotal": 3250 } ],
  "customer": { "name": "…", "phone": "…", "email": "…", "address": "…", "city": "…", "governorate": "…", "notes": "" },
  "currency": "EGP"
}
```

### `POST /api/orders`

Signed in. Body:

```json
{
  "items": [ { "id": "aurel-headphones", "qty": 2 } ],
  "customer": { "name": "…", "phone": "…", "email": "…", "address": "…", "city": "…", "governorate": "…", "notes": "…" },
  "payment": "cod",
  "coupon": "NILE10"
}
```

`201` with `{ "order": { … } }`. The server ignores any price or total in the body: it prices every line from `worker/src/products.js`, checks stock, applies the coupon, adds delivery (free from EGP 1,500, otherwise EGP 60) and stores the result. `422` with `fields` for an empty cart, an unknown product, a quantity outside 1–99 or above stock, or missing delivery details. Limits: 20 lines, 99 per line.

### `GET /api/orders/:id`

Signed in. `200` with `{ "order": { … } }`. `404` if the order belongs to someone else — the query is scoped by `user_id`, so one account can never read another's order.

### `POST /api/orders/:id/status`

Signed in. Body `{ "status": "packing" }`. Statuses run `received → packing → shipped → delivered`; the API only accepts the next step, `409 bad_transition` otherwise, `422` for an unknown status.

### `POST /api/coupons/validate`

Body `{ "code": "NILE10" }`. `200` with `{ "valid": true, "code": "NILE10", "percent": 10 }`, or `{ "valid": false, "message": "That code is not valid." }`. The discount is recalculated on the server when the order is placed.

### `GET /api/health`

`200` with `{ "ok": true, "service": "nile-market-api", "products": 13, "database": "ok" }`.

### CORS

`Access-Control-Allow-Origin` is returned only for `https://mustafamuhamed24.github.io` and any `http://localhost:<port>` or `http://127.0.0.1:<port>`. Preflights answer `204`.

## Database

`schema.sql` creates the tables; `migrate-2.sql` adds the ones introduced with reviews and coupons.

```sql
users     (id, email UNIQUE, name, password_hash, created_at)
sessions  (token PRIMARY KEY, user_id → users.id, created_at, expires_at)
orders    (id, number UNIQUE, user_id → users.id, created_at, status, payment,
           subtotal, shipping, total, discount, coupon, item_count,
           items_json, customer_json)
reviews   (id, product_id, user_id → users.id, name, rating, body, created_at)
coupons   (code PRIMARY KEY, percent, active)
```

Indexes: `sessions(user_id)`, `orders(user_id, created_at DESC)`, `reviews(product_id, created_at DESC)`. Deleting a user cascades to their sessions, orders and reviews. Orders keep their priced lines as JSON so a later catalogue change never rewrites history.

## Security

- **Passwords.** PBKDF2-SHA256, 100,000 iterations, 16-byte random salt per user, stored as `pbkdf2$<iterations>$<salt>$<hash>`. Comparison is constant-time.
- **Sessions.** 32 random bytes, base64url, stored in D1 with a 30-day expiry, sent by the client as `Authorization: Bearer <token>`. Logout deletes the row.
- **Authorisation.** Order and review queries are scoped by the `user_id` from the session, never by an id in the request.
- **Money.** Prices, stock, discounts, delivery and totals are computed on the server from `src/products.js`. A total sent by the client is ignored.
- **Input.** Bodies are parsed defensively, every field is type-checked and length-limited, and errors return field-keyed messages rather than stack traces.
- **Transport.** HTTPS only, on both `workers.dev` and GitHub Pages.

The token lives in `localStorage`, which is the usual trade-off for a static front end with no server-rendered session; it is readable by any script on the page, so a production store would move to an httpOnly cookie on its own domain.

## Run it locally

The API and the front end run separately.

```bash
# 1. the API, with a local D1 database
cd projects/ecommerce/worker
npm install
npx wrangler d1 execute nile-market-db --local --file=./schema.sql
npx wrangler d1 execute nile-market-db --local --file=./seed.sql
npx wrangler d1 execute nile-market-db --local --file=./migrate-2.sql
npm run dev                       # http://127.0.0.1:8787

# 2. the front end, pointed at it
cd ../app
npm install
VITE_API_BASE=http://127.0.0.1:8787 npm run dev    # http://localhost:5173/projects/ecommerce/
```

`npm run dev` serves the app at the same `/projects/ecommerce/` base path it uses in production, so a link that works locally works on Pages.

## Build and deploy

```bash
cd projects/ecommerce/app
npm run build        # writes ../index.html and ../assets/
```

Build without `VITE_API_BASE` for production: `src/lib/api.js` then falls back to `https://nile-market-api.hallaha-app.workers.dev`. Commit the built files along with the source — Pages serves `projects/ecommerce/index.html` and `assets/` as plain files.

Deploying the API:

```bash
cd projects/ecommerce/worker
npx wrangler d1 execute nile-market-db --remote --file=./schema.sql
npx wrangler d1 execute nile-market-db --remote --file=./seed.sql
npx wrangler d1 execute nile-market-db --remote --file=./migrate-2.sql
npx wrangler deploy
```

`wrangler.toml` names the worker `nile-market-api` and binds the D1 database `nile-market-db`. If the worker is deployed under a different URL, set `VITE_API_BASE` when building the front end and add the new site origin to the CORS allow-list in `worker/src/index.js`.

## Design

Ink (`#111318`), warm ivory (`#F7F4EE`) and coral (`#E4572E`), with a sage grey for secondary text. Tokens are the custom properties at the top of `src/styles.css`. Layout is a four-column grid on desktop, two on tablet, one on mobile, with 44px minimum touch targets and no horizontal overflow from 360px up.
