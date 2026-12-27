# مركز حركة — Markaz Haraka

An Arabic-first booking system for a physiotherapy clinic: patients pick a service, a therapist and a
free slot in four steps and get a receipt; the front desk works the same bookings from an admin
dashboard. The whole interface is right-to-left, in Egyptian Arabic, and built mobile-first.

- Live: <https://mustafamuhamed24.github.io/projects/booking/>
- Case study: <https://mustafamuhamed24.github.io/projects/case-booking.html>

## What it does

**For patients**

- Clinic home page: opening hours, the six services with duration and price, the team, and what to expect on a visit.
- Four-step booking: service → slot → details → confirm, with a live summary of the choice beside the form.
- Available slots come from the clinic's working hours, the service duration and the bookings already taken; Fridays are closed, past times are never offered, and a therapist can be chosen or left open.
- Phone numbers and names are validated in Arabic, with inline messages rather than an alert.
- A receipt with a booking code, a downloadable calendar file, and the confirmation message the clinic would send over WhatsApp and email.
- Cancel from the receipt, up to six hours before the appointment.

**For the front desk**

- Sign-in, then today's numbers: bookings today, upcoming, completed and cancelled.
- Tabs for today, upcoming, all and cancelled, plus search by name, phone or booking code.
- Every booking carries its service, therapist, price, phone, code and notes; the status can be moved to confirmed, arrived, completed, no-show or cancelled, and the patient's receipt updates with it.
- The dashboard opens with realistic bookings already in place, so it reads like a working day rather than an empty shell.

Sign-in for the dashboard: `reception@haraka.clinic` / `haraka2026`.

## Features worth naming

- Fully RTL: layout, numbers, dates and the Arabic weekday names are formatted for Arabic readers, and the Latin phone numbers keep their own direction inside the line.
- Cairo, self-hosted, so the typography does not depend on a third-party font service.
- Loading skeletons, empty states for every list, an error state with a retry, and toasts for each change.
- Responsive from 360px: the slot grid, the summary rail and the dashboard rows all reflow into single columns.

## Tech

- React 18 with Vite, plain CSS with custom properties, no UI framework and no chart library.
- A small store over `localStorage` behind an async interface, so every screen goes through the loading, empty and error paths a real API would produce.
- Dates and slots computed from the clinic's schedule rather than hard-coded; seeded bookings generated from a fixed set so the day looks the same on every visit.

## Run it

```bash
cd projects/booking/app
npm install
npm run dev      # http://localhost:5173
npm run build    # writes index.html and assets/ into projects/booking/
```

The built output in `projects/booking/` is committed, so the page on GitHub Pages is served as plain
files with no build step.

## Structure

```
projects/booking/
  index.html              built page (committed)
  assets/                 built JS, CSS and the Cairo font files
  app/
    src/App.jsx           routes and shell
    src/lib/data.js       clinic, services, team, schedule and slot logic
    src/lib/store.js      bookings store, session, create/update/cancel
    src/views/            Home, Book, Confirmation, Admin
    src/components/       badges, toasts, empty states
```
