# Nile Market API

A small REST API for the storefront demo, written as a Cloudflare Worker in plain
JavaScript (no framework, no dependencies).

```
GET  /api/products        the catalogue, categories and the delivery rules
GET  /api/products/:id    one product
POST /api/orders          place a demo order
GET  /api/health          liveness check
```

## What the server does

`POST /api/orders` takes the cart and the delivery details, checks them, and works
out the money itself:

- prices come from `src/products.js`, not from the request;
- a line is rejected when the product is unknown, the quantity is not 1–99, or the
  quantity is above the stock in the catalogue;
- delivery is free from EGP 1,500, otherwise EGP 60;
- the subtotal, delivery and total in the response are the numbers the server
  computed. Anything the client sends as a total is ignored.

A valid request answers `201` with the order: its number (`NM-1234-5678`), the
priced lines, subtotal, delivery, total, payment method and a delivery estimate.
Bad input answers `422` with a `fields` object keyed by form field, which the
storefront shows next to the inputs.

No order is stored and no payment is taken: this is a demo.

## CORS

`Access-Control-Allow-Origin` is returned for:

- `https://mustafamuhamed24.github.io`
- any `http://localhost:<port>` or `http://127.0.0.1:<port>` origin

Other origins get no CORS header, so a browser will not read the response.
`OPTIONS` preflights are answered with `204`.

## Run it locally

```bash
cd projects/ecommerce/worker
npm install
npm run dev        # http://127.0.0.1:8787
```

Then point the storefront at it while developing:

```bash
cd ../app
VITE_API_BASE=http://127.0.0.1:8787 npm run dev
```

## Deploy

```bash
cd projects/ecommerce/worker
npx wrangler deploy
```

The worker is named `nile-market-api` in `wrangler.toml`. After deploying, check
that the storefront's `VITE_API_BASE` (see `app/src/lib/api.js`) matches the URL
Cloudflare prints, and rebuild the storefront.

The catalogue is static for now. When orders need to be stored, bind D1 or KV in
`wrangler.toml` and write the order there — the commented block at the bottom of
that file is the starting point.
