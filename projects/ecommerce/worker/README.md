# Nile Market API

The REST API behind the storefront, written as a Cloudflare Worker in plain JavaScript — no framework, no dependencies — with a Cloudflare D1 database.

Live: <https://nile-market-api.hallaha-app.workers.dev> (`GET /api/health` for a liveness check)

## Routes

```
GET  /api/products                 the catalogue, categories and delivery rules
GET  /api/products/:id             one product
GET  /api/products/:id/reviews     reviews for a product + average
POST /api/products/:id/reviews     add a review (signed in)
POST /api/auth/signup              create an account → session token
POST /api/auth/login               sign in → session token
GET  /api/auth/me                  the signed-in user
POST /api/auth/logout              drop the session
GET  /api/orders                   the signed-in user's orders
POST /api/orders                   place an order (signed in)
GET  /api/orders/:id               one order (signed in, own orders only)
POST /api/orders/:id/status        advance the order status one step
POST /api/coupons/validate         check a coupon code
GET  /api/health                   liveness + database check
```

Request and response bodies for every route are documented in [`../app/README.md`](../app/README.md#api).

## What the server owns

The client sends product ids and quantities; it never sends money. `POST /api/orders` prices every line from `src/products.js`, rejects unknown products, quantities outside 1–99 and quantities above stock, applies the coupon, adds delivery (free from EGP 1,500, otherwise EGP 60) and stores the result against the signed-in user. Any total in the request body is ignored.

Errors answer `{ "error": "<code>", "message": "<text>", "fields": { … } }`; `fields` is present on `422` validation failures and is keyed by form field, so the storefront can put each message next to its input.

## Security

- Passwords: PBKDF2-SHA256, 100,000 iterations, 16-byte per-user salt, constant-time comparison.
- Sessions: 32 random bytes, stored in D1 with a 30-day expiry, sent as `Authorization: Bearer <token>`.
- Every order and review query is scoped by the session's `user_id`; an id in the request cannot reach another account's data.
- Order status can only move forward one step (`received → packing → shipped → delivered`).

## CORS

`Access-Control-Allow-Origin` is returned for `https://mustafamuhamed24.github.io` and for any `http://localhost:<port>` / `http://127.0.0.1:<port>` origin. Other origins get no CORS header. Preflights answer `204`.

## Files

```
src/index.js      router and handlers
src/products.js   the catalogue — prices, stock, categories, delivery rules
schema.sql        users, sessions, orders
migrate-2.sql     reviews, coupons
seed.sql          the demo account
wrangler.toml     worker name, D1 binding
```

## Run it locally

```bash
npm install
npx wrangler d1 execute nile-market-db --local --file=./schema.sql
npx wrangler d1 execute nile-market-db --local --file=./seed.sql
npx wrangler d1 execute nile-market-db --local --file=./migrate-2.sql
npm run dev        # http://127.0.0.1:8787
```

Then point the storefront at it:

```bash
cd ../app
VITE_API_BASE=http://127.0.0.1:8787 npm run dev
```

## Deploy

```bash
npx wrangler d1 execute nile-market-db --remote --file=./schema.sql
npx wrangler d1 execute nile-market-db --remote --file=./seed.sql
npx wrangler d1 execute nile-market-db --remote --file=./migrate-2.sql
npx wrangler deploy
```

`wrangler.toml` names the worker `nile-market-api` and binds the D1 database `nile-market-db`. Keep the same database across deploys — the orders live there.

Demo account: `demo@nilemarket.test` / `demo1234`. No payment is taken.
