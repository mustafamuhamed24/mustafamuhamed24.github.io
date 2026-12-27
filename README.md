# Portfolio — Mustafa Muhamed Khamis

A static one-page front-end portfolio, plain HTML, CSS and JavaScript. No build step, no dependencies, no external requests: the Inter font is served from this folder, so the site works offline and on GitHub Pages exactly as it is. The one exception is the storefront demo in `projects/ecommerce/`, which is written in React and compiled with Vite; its built output is committed, so the site still deploys as plain files.

## Structure

```
index.html                     the portfolio page
assets/css/styles.css          site styles
assets/js/main.js              mobile menu + current year
assets/fonts/inter-var.woff2   Inter, latin subset (400–700)
assets/img/                    favicon, social preview, project thumbnails
assets/Mustafa-Muhamed-Khamis-Full-Stack-CV.pdf   the full-stack CV, linked from the Hero and Contact buttons
projects/orders-dashboard/     demo 1: orders console (index.html, styles.css, app.js)
projects/tv-guide/             demo 2: IPTV-style guide (index.html, styles.css, app.js)
projects/ecommerce/            demo 3: storefront, built output (index.html, assets/)
projects/ecommerce/app/        the React + Vite source for demo 3
projects/ecommerce/worker/     the Cloudflare Worker API behind demo 3 (D1, auth)
.nojekyll                      keep GitHub Pages from running Jekyll
```

The demos are self-contained pages inside `projects/` and are linked from the Projects section. The first two are plain HTML, CSS and JavaScript and run entirely on sample data in their own code. The storefront is React, compiled by Vite into `projects/ecommerce/`, and talks to the Cloudflare Worker API in `projects/ecommerce/worker/` for its catalogue, accounts and orders.

The "Download CV" buttons point at `assets/Mustafa-Muhamed-Khamis-Full-Stack-CV.pdf`, a full-stack version of the CV built to match this site. The original customer-support CV is kept outside this folder and is not served by the site. To swap the file, overwrite it and keep the same name, or update the two `href`s in `index.html`.

## The storefront demo (React + Vite)

`projects/ecommerce/` holds two things: the page that is served (`index.html` and `assets/`, which is build output) and the project that produces it (`app/`, with `src/`, `package.json` and `vite.config.js`). Only the built files are needed to view the site; the source is there to read and to rebuild from.

```
cd projects/ecommerce/app
npm install
npm run dev     # dev server at http://localhost:5173/projects/ecommerce/
npm run build   # writes index.html and assets/ into projects/ecommerce/
```

The base path is set in `vite.config.js`:

```js
base: "/projects/ecommerce/"
```

That matches `https://mustafamuhamed24.github.io/projects/ecommerce/`. If the site is ever served from a subfolder (for example `https://mustafamuhamed24.github.io/portfolio/`), change that line to `base: "./"` and run `npm run build` again; every asset link then becomes relative.

## The storefront API

`projects/ecommerce/worker/` is a Cloudflare Worker (plain JavaScript, no framework) with a D1 database:

```
GET  /api/products        GET /api/products/:id
POST /api/auth/signup     POST /api/auth/login
GET  /api/auth/me         POST /api/auth/logout
GET  /api/orders          POST /api/orders
```

Passwords are PBKDF2-SHA256 hashes with a per-user salt; sessions are random tokens stored in D1 and sent as a bearer token. Orders are stored against the signed-in user, and the server validates each order and prices it from its own catalogue, so the client cannot set a total.

```bash
cd projects/ecommerce/worker
npm install
npx wrangler d1 execute nile-market-db --local --file=./schema.sql
npx wrangler d1 execute nile-market-db --local --file=./seed.sql   # demo account
npm run dev        # http://127.0.0.1:8787
```

The storefront is pointed at the API by `VITE_API_BASE` (`app/src/lib/api.js` defaults to `https://nile-market-api.hallaha-app.workers.dev`). Build it against a local worker with:

```bash
cd projects/ecommerce/app
VITE_API_BASE=http://127.0.0.1:8787 npm run build
```

If the API cannot be reached the storefront still renders from its bundled catalogue and says so in a small note; signing in and placing orders need the API.

The demo account is `demo@nilemarket.test` with the password `demo1234`.

## Preview locally

Open `index.html` in a browser, or serve the folder so relative paths behave like production:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Publishing on GitHub Pages

1. Create a repository, for example `mustafamuhamed24.github.io` for the shortest URL (`https://mustafamuhamed24.github.io`), or any name such as `portfolio` (`https://mustafamuhamed24.github.io/portfolio/`).
2. Upload the contents of this folder to the repository root, keeping the folder structure.
3. In the repository: Settings → Pages → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)` → Save.
4. The site is live within a minute or two at the address GitHub shows on that page.

All links inside the site are relative, so it works at the root of a domain or inside a subfolder without changes.

## Editing the content

- Text, sections, links: `index.html`.
- Colours and layout: the custom properties at the top of `assets/css/styles.css`.
- Experience entries: the `<li class="job">` blocks in the Experience section.
- Project cards: the `<article class="project">` blocks; thumbnails live in `assets/img/`.

The site is written as a front-end portfolio only: the About, Experience, Projects and Skills sections cover front-end work.
