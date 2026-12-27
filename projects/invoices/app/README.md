# دفتر المحل — source

React 18 + Vite source for the cashier app in `../`. Plain CSS, no UI framework.

```bash
npm install
npm run dev      # dev server on :5173
npm run build    # writes ../index.html and ../assets/
```

- `src/lib/data.js` — the shop, the catalogue, the seeded invoices and the money/date helpers.
- `src/lib/store.js` — async store over `localStorage`: session, invoices, stock, report helpers.
- `src/views/POS.jsx` — search, item grid, invoice panel (a bottom sheet on phones) and checkout.
- `src/views/Items.jsx` — catalogue, add/edit, restock, remove.
- `src/views/Reports.jsx` — the day's numbers, the seven-day chart and the invoice list.
- `src/views/Receipt.jsx` — the printable receipt and the print stylesheet hooks.

Owner sign-in: `saber@elnour.market` / `elnour2026`.
