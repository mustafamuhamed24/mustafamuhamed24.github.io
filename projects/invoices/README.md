# دفتر المحل — Daftar

A cashier, invoicing and stock app for a small shop, in Arabic and right to left. The owner opens it on
the counter machine or a phone, sells by searching a name or scanning a barcode, prints the receipt, and
closes the day with a report of what sold, what it earned and what needs restocking.

- Live: <https://mustafamuhamed24.github.io/projects/invoices/>
- Case study: <https://mustafamuhamed24.github.io/projects/case-invoices.html>

## What it does

**الكاشير**

- Search an item by name or type/scan its barcode and press Enter: an exact barcode match goes straight into the invoice.
- Category chips, a grid of the shop's items with price and remaining stock, one tap to add.
- Quantity steppers, remove a line, a discount, a customer name, and cash / card / wallet.
- The invoice is saved with a running number, the stock of every line drops by what was sold, and the receipt opens ready to print.

**الأصناف والمخزون**

- Every item with its barcode, category, selling price, cost, unit and stock.
- Add an item, edit it, restock it, or remove it from the list; low and out-of-stock items are flagged.
- Totals at the top: number of items, stock value at cost, and how many need restocking.

**التقرير**

- A day's sales, invoice count, average basket and estimated profit, computed from the invoices of that day.
- The last seven days as a bar chart, the payment split, and the best-selling items.
- Every invoice of the day with its time, pieces, payment and total, and a button to open the receipt again.

**الفاتورة**

- A printable receipt: shop header, invoice number, date and time, cashier, customer, payment method, tax number, the lines, the totals and a footer.
- «طباعة الفاتورة» sends it to the printer, «حفظ PDF» opens the same dialog to save it as a PDF. A print stylesheet drops the app chrome so only the receipt prints.

Sign-in for the shop owner: `saber@elnour.market` / `elnour2026`.

## Details worth naming

- Fully RTL: the layout, the tables, the barcode and phone fields (isolated so digits keep their direction), the Arabic weekday and month names.
- Cairo, self-hosted, so the typography does not depend on a third-party font service.
- Loading skeletons, an empty state for every list, an error state with a retry, and a toast for every change.
- Responsive from 360px: the invoice panel becomes a bottom sheet with a running total bar, the item table becomes cards, and the tabs move to a bottom bar.

## Tech

- React 18 with Vite, plain CSS with custom properties, no UI framework and no chart library (the seven-day chart is plain markup and CSS).
- A small store over `localStorage` behind an async interface, so every screen goes through the loading, empty and error paths a real API would produce.
- Invoices and stock live in the same record: saving an invoice writes the invoice and decrements the stock of its lines in one step.
- Seeded with a shop's catalogue and eight days of invoices so the report has something real to show on the first open.

## Run it

```bash
cd projects/invoices/app
npm install
npm run dev      # http://localhost:5173
npm run build    # writes index.html and assets/ into projects/invoices/
```

The built output in `projects/invoices/` is committed, so the page on GitHub Pages is served as plain
files with no build step.

## Structure

```
projects/invoices/
  index.html              built page (committed)
  assets/                 built JS, CSS and the Cairo font files
  app/
    src/App.jsx           shell, session, tabs, toasts
    src/lib/data.js       shop, catalogue seed, invoices seed, money and date helpers
    src/lib/store.js      workspace store, session, invoices, stock, reports
    src/views/            SignIn, POS, Items, Reports, Receipt
    src/components/       toasts, empty state, skeleton, error state
```
