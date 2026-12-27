import { useCallback, useEffect, useRef, useState } from "react";
import * as store from "./lib/store.js";
import SignIn from "./views/SignIn.jsx";
import Overview from "./views/Overview.jsx";
import Customers from "./views/Customers.jsx";
import Team from "./views/Team.jsx";
import Settings from "./views/Settings.jsx";
import { Avatar, Toasts, initials } from "./components/ui.jsx";

const NAV = [
  { id: "overview", label: "Overview" },
  { id: "customers", label: "Accounts" },
  { id: "team", label: "Team" },
  { id: "settings", label: "Settings" }
];

const TITLES = {
  overview: ["Overview", "Revenue at a glance"],
  customers: ["Accounts", "Every company paying for the product"],
  team: ["Team", "Who can open the workspace"],
  settings: ["Settings", "Workspace and notifications"]
};

export default function App() {
  const [state, setState] = useState(null);
  const [status, setStatus] = useState("loading");
  const [bootError, setBootError] = useState("");
  const [user, setUser] = useState(null);
  const [view, setView] = useState("overview");
  const [query, setQuery] = useState("");
  const [openCustomerId, setOpenCustomerId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const toastId = useRef(0);

  const notify = useCallback((message, tone = "good") => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((current) => [...current.slice(-2), { id, message, tone }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4200);
  }, []);

  const boot = useCallback(async () => {
    setStatus("loading");
    setBootError("");
    try {
      const next = await store.init();
      setState(store.clone(next));
      setUser(store.currentUser());
      setStatus("ready");
    } catch (error) {
      setBootError(error.message || "The workspace could not be loaded.");
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    boot();
  }, [boot]);

  const refresh = useCallback(() => {
    const next = store.getState();
    if (next) setState(store.clone(next));
    setUser(store.currentUser());
  }, []);

  const go = (nextView) => {
    setView(nextView);
    setSidebarOpen(false);
    setAccountOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openCustomer = (customer) => {
    if (!customer) {
      setOpenCustomerId(null);
      return;
    }
    setOpenCustomerId(typeof customer === "string" ? customer : customer.id);
    if (view !== "customers") setView("customers");
  };

  const onSearch = (value) => {
    setQuery(value);
    if (value && view !== "customers") setView("customers");
  };

  if (status === "loading") {
    return (
      <div style={{ display: "grid", placeItems: "center", minHeight: "100vh", gap: 14, color: "var(--muted)" }}>
        <span className="skeleton" style={{ display: "block", width: 44, height: 44, borderRadius: 12 }} />
        <p style={{ fontSize: 13.5 }}>Opening the workspace…</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="error-panel" style={{ minHeight: "100vh" }}>
        <h3>The workspace could not be opened</h3>
        <p>{bootError}</p>
        <button type="button" className="btn btn-primary" onClick={boot}>Try again</button>
      </div>
    );
  }

  if (!user) {
    return (
      <SignIn
        onSignedIn={(signedIn) => {
          refresh();
          setUser(signedIn);
          setView("overview");
          notify(`Welcome back, ${signedIn.name.split(" ")[0]}`);
        }}
      />
    );
  }

  const [title, crumb] = TITLES[view];
  const readOnly = user.role !== "owner";

  return (
    <div className="app">
      <a className="skip" href="#main">Skip to content</a>

      {sidebarOpen ? <div className="sidebar-scrim" onClick={() => setSidebarOpen(false)} /> : null}

      <aside className={`sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="17" height="17">
              <path d="M5 18V7l7 6 7-6v11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <strong>{state.workspace.name}</strong>
            <span>Revenue workspace</span>
          </div>
        </div>

        <nav className="nav" aria-label="Sections">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${view === item.id ? "is-active" : ""}`}
              onClick={() => go(item.id)}
              aria-current={view === item.id ? "page" : undefined}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                {item.id === "overview" ? <path d="M4 13h6V5H4v8Zm10 6h6V11h-6v8ZM4 19h6v-3H4v3Zm10-11h6V5h-6v3Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /> : null}
                {item.id === "customers" ? <path d="M4 7h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Zm0 0 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /> : null}
                {item.id === "team" ? <path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3 19a5 5 0 0 1 10 0m1 0a4 4 0 0 1 7-2.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /> : null}
                {item.id === "settings" ? <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l1.7-1.3-2-3.4-2 .8a7.5 7.5 0 0 0-2-1.2L14.6 3h-4l-.4 2.1a7.5 7.5 0 0 0-2 1.2l-2-.8-2 3.4 1.7 1.3a7.4 7.4 0 0 0 0 2.4L4.2 14l2 3.4 2-.8a7.5 7.5 0 0 0 2 1.2l.4 2.1h4l.4-2.1a7.5 7.5 0 0 0 2-1.2l2 .8 2-3.4-1.7-1.3c.1-.4.1-.8.1-1.2Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /> : null}
              </svg>
              {item.label}
              {item.id === "customers" ? <span className="pill">{state.customers.length}</span> : null}
              {item.id === "team" && state.invites.length ? <span className="pill">{state.invites.length}</span> : null}
            </button>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="plan-card">
            <strong>Team plan</strong>
            {state.users.length} of 10 seats used
            <span className="bar"><span style={{ width: `${(state.users.length / 10) * 100}%` }} /></span>
            Invite from the Team page
          </div>
          <button type="button" className="user-chip" onClick={() => setAccountOpen((value) => !value)} aria-expanded={accountOpen}>
            <span className="avatar tone-2">{initials(user.name)}</span>
            <span>
              <strong>{user.name}</strong>
              <span>{user.role === "owner" ? "Owner" : "Member"}</span>
            </span>
          </button>
          {accountOpen ? (
            <div className="plan-card" style={{ display: "grid", gap: 8 }}>
              <span style={{ wordBreak: "break-all" }}>{user.email}</span>
              <button
                type="button"
                className="btn btn-sm"
                style={{ background: "transparent", borderColor: "rgba(255,255,255,0.2)", color: "#dbe4f0" }}
                onClick={() => {
                  store.signOut();
                  setUser(null);
                  setAccountOpen(false);
                }}
              >
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button type="button" className="icon-button menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            </svg>
          </button>
          <div>
            <h1>{title}</h1>
            <span className="crumb">{crumb}</span>
          </div>

          <div className="search">
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M16 16l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Search accounts"
              aria-label="Search accounts"
            />
          </div>

          <div className="topbar-actions">
            <button type="button" className="icon-button" onClick={() => go("customers")} aria-label="Accounts">
              <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                <path d="M4 7h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Zm0 0 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" className="icon-button" onClick={() => go("team")} aria-label="Team">
              <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                <path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3 19a5 5 0 0 1 10 0m1 0a4 4 0 0 1 7-2.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </button>
            <Avatar name={user.name} tone={2} size={34} />
          </div>
        </header>

        <main className="content" id="main">
          {view === "overview" ? (
            <Overview state={state} loading={false} onOpenCustomer={openCustomer} onGoCustomers={() => go("customers")} />
          ) : null}

          {view === "customers" ? (
            <Customers
              state={state}
              loading={false}
              query={query}
              onQuery={setQuery}
              openId={openCustomerId}
              onOpen={setOpenCustomerId}
              onToast={notify}
              onRefresh={refresh}
              readOnly={readOnly}
            />
          ) : null}

          {view === "team" ? <Team state={state} user={user} onToast={notify} onRefresh={refresh} /> : null}

          {view === "settings" ? (
            <Settings
              state={state}
              user={user}
              onToast={notify}
              onRefresh={refresh}
              onReset={() => {
                store.reset();
                window.location.reload();
              }}
            />
          ) : null}
        </main>
      </div>

      <Toasts items={toasts} onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))} />
    </div>
  );
}
