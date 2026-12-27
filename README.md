# Portfolio — Mustafa Muhamed Khamis

A static one-page front-end portfolio, plain HTML, CSS and JavaScript. No build step, no dependencies, no external requests: the Inter font is served from this folder, so the site works offline and on GitHub Pages exactly as it is.

## Structure

```
index.html                     the portfolio page
assets/css/styles.css          site styles
assets/js/main.js              mobile menu + current year
assets/fonts/inter-var.woff2   Inter, latin subset (400–700)
assets/img/                    favicon, social preview, project thumbnails
assets/Mustafa-Muhamed-Khamis-Front-End-CV.pdf   the front-end CV, linked from the Hero and Contact buttons
projects/orders-dashboard/     demo 1: orders console (index.html, styles.css, app.js)
projects/tv-guide/             demo 2: IPTV-style guide (index.html, styles.css, app.js)
.nojekyll                      keep GitHub Pages from running Jekyll
```

Both demos are self-contained pages inside `projects/` and are linked from the Projects section. They run on sample data held in their own JavaScript; nothing is sent anywhere.

The "Download CV" buttons point at `assets/Mustafa-Muhamed-Khamis-Front-End-CV.pdf`, a front-end version of the CV built to match this site. The original customer-support CV is kept outside this folder and is not served by the site. To swap the file, overwrite it and keep the same name, or update the two `href`s in `index.html`.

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
