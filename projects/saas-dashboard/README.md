# Meridian — revenue operations for subscription teams

A workspace where a small revenue team can read the health of a subscription business on one screen: recurring revenue, churn, plan mix, every account with its owner, and the people who can open the workspace.

Live: <https://mustafamuhamed24.github.io/projects/saas-dashboard/>

The sign-in form opens with the workspace owner already filled in, so the dashboard is one click away.

## What it does

**Sign in, sign up, roles.** Accounts are stored with a salted hash of the password, a session is kept in the browser for fourteen days, and every member is either an owner or a member. Owners can invite people, change roles, remove members and edit the workspace; members can read everything and change nothing, and the screens say so instead of showing dead buttons.

**Overview.** Monthly recurring revenue, active accounts, churn for the last thirty days and net revenue retention, each with its comparison to the previous month. A twelve-month revenue line, plan mix by share of revenue, won against lost revenue for the last six months, the most recent activity, and the five largest accounts.

**Accounts.** Sixty-four accounts with plan, seats, monthly revenue, health score, status, owner, city and start date. Search across company, contact, email and city; filter by plan and status; sort by name, revenue, health or start date; eight rows a page. Opening a row slides in a panel where an owner can change the status, move the account to another plan (which re-prices it from the plan table), reassign the owner and leave an internal note.

**Team.** Everyone in the workspace with their role, plus pending invites. Owners send invites by email, choose the access level, change a member's role, remove a member, and withdraw an invite. The workspace cannot be left without an owner.

**Settings.** Workspace name, region, notification preferences, a CSV export of every account, and a reset that puts the original book of business back.

**States.** Skeleton loaders while the workspace opens, an empty state when a filter matches nothing, an error screen with a retry when the stored workspace cannot be read, and a toast for every change that succeeds or fails.

## The numbers are computed, not typed in

Nothing on the dashboard is a hard-coded figure. Each account carries its plan, seats, monthly revenue, start date and, if it left, a cancellation date. From those records:

- monthly recurring revenue for any month is the sum of the accounts that were live at the end of it;
- the twelve-month series, new revenue and lost revenue are the same sum and the same date comparisons;
- churn is the number of cancellations in the window over the accounts live when the window opened;
- net revenue retention is the revenue now, less what came from accounts opened in the window, over the revenue a month ago;
- the plan mix is a group-by over the same rows.

Change an account's plan in the panel and every figure on the overview moves with it.

## Stack

- React 18 with Vite, plain CSS. No UI library, no chart library: the line, bar and mix charts are drawn as SVG in `src/components/Charts.jsx`.
- A workspace store in `src/lib/store.js` that keeps the data in `localStorage` behind an async API, with the same loading, empty and error paths a network call would produce.
- Seed data and every metric in `src/lib/data.js`, generated once from a fixed seed so the workspace looks the same on every visit.
- Passwords hashed with SHA-256 over a per-account salt through WebCrypto. This is a browser-only product, so the hash lives in the same storage as the data; a server would move it behind an API.

## Run it

```bash
cd projects/saas-dashboard/app
npm install
npm run dev      # http://localhost:5173/projects/saas-dashboard/
npm run build    # writes index.html and assets/ into projects/saas-dashboard/
```

The build base is `/projects/saas-dashboard/` in `vite.config.js`; the built files are committed so GitHub Pages serves them as plain files.

## Structure

```
projects/saas-dashboard/
├── index.html            built page
├── assets/               built JS and CSS
└── app/
    ├── src/
    │   ├── App.jsx       shell, navigation, session, toasts
    │   ├── views/        Overview, Customers, Team, Settings, SignIn
    │   ├── components/   Charts, ui (avatar, badges, drawer, skeletons, toasts)
    │   ├── lib/data.js   seed records and the metrics computed from them
    │   ├── lib/store.js  persistence, session, mutations
    │   └── styles.css    design tokens and layout
    └── vite.config.js
```

## Sign-in

`yara@meridian.app` / `meridian2026` — the owner account, filled in on the sign-in screen. Every seeded teammate uses the same password.
