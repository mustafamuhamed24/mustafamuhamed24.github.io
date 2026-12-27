# مركز حركة — source

React 18 + Vite source for the booking system in `../`. Plain CSS, no UI framework.

```bash
npm install
npm run dev      # dev server on :5173
npm run build    # writes ../index.html and ../assets/
```

- `src/lib/data.js` — the clinic, services, team, working hours, slot generation and the seeded bookings.
- `src/lib/store.js` — async store over `localStorage`: session, create, update status, cancel.
- `src/views/Book.jsx` — the four-step wizard and its summary rail.
- `src/views/Admin.jsx` — front-desk sign-in, today's numbers, tabs, search and status changes.

Dashboard sign-in: `reception@haraka.clinic` / `haraka2026`.
