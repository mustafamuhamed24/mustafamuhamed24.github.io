import { useCallback, useEffect, useRef, useState } from "react";
import * as store from "./lib/store.js";
import { CLINIC } from "./lib/data.js";
import Home from "./views/Home.jsx";
import Book from "./views/Book.jsx";
import Confirmation from "./views/Confirmation.jsx";
import Admin from "./views/Admin.jsx";
import { Toasts } from "./components/ui.jsx";

export default function App() {
  const [status, setStatus] = useState("loading");
  const [bootError, setBootError] = useState("");
  const [bookings, setBookings] = useState([]);
  const [view, setView] = useState("home");
  const [initialService, setInitialService] = useState(null);
  const [lastBooking, setLastBooking] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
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
      const rows = await store.init();
      setBookings([...rows]);
      setAdmin(store.adminSession());
      setStatus("ready");
    } catch (error) {
      setBootError(error.message || "تعذّر تحميل المواعيد.");
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    boot();
  }, [boot]);

  const refresh = useCallback(() => {
    setBookings([...store.getBookings()]);
  }, []);

  const go = (next, options = {}) => {
    if (options.serviceId) setInitialService(options.serviceId);
    if (next === "book" && !options.serviceId) setInitialService(null);
    setView(next);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (status === "loading") {
    return (
      <div style={{ display: "grid", placeItems: "center", minHeight: "100vh", gap: 12, color: "var(--muted)" }}>
        <span className="skeleton" style={{ width: 46, height: 46, borderRadius: 14 }} />
        <p style={{ fontSize: 14 }}>بنجهّز المواعيد…</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div style={{ display: "grid", placeItems: "center", minHeight: "100vh", gap: 12, textAlign: "center", padding: 24 }}>
        <h2 style={{ fontSize: 18 }}>تعذّر تحميل المواعيد</h2>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>{bootError}</p>
        <button type="button" className="btn btn-primary" onClick={boot}>حاول تاني</button>
      </div>
    );
  }

  const navItems = [
    { id: "home", label: "الرئيسية" },
    { id: "book", label: "احجز موعد" },
    { id: "admin", label: "لوحة الاستقبال" }
  ];

  return (
    <>
      <header className="site-head">
        <div className="shell site-head-inner">
          <a className="logo" href="#top" onClick={(event) => { event.preventDefault(); go("home"); }}>
            <span className="mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path d="M6 18V7h3.4l2.6 5 2.6-5H18v11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
            </span>
            <span>
              {CLINIC.name}
              <small>{CLINIC.tagline}</small>
            </span>
          </a>

          <nav className="site-nav" aria-label="التنقل">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={view === item.id ? "is-active" : ""}
                onClick={() => go(item.id)}
                aria-current={view === item.id ? "page" : undefined}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="head-actions">
            <span className="head-phone">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path d="M6 4h3l2 5-2.2 1.6a12 12 0 0 0 5.6 5.6L16 14l5 2v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 6.2 2 2 0 0 1 6 4Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
              </svg>
              <span dir="ltr">{CLINIC.phone}</span>
            </span>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => go("book")}>احجز موعد</button>
            <button type="button" className="nav-toggle" aria-label="القائمة" onClick={() => setMenuOpen(true)}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-nav ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        <div className="scrim" onClick={() => setMenuOpen(false)} />
        <div className="panel" role="dialog" aria-label="القائمة">
          <div className="head">
            <strong>{CLINIC.name}</strong>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMenuOpen(false)} aria-label="إغلاق">✕</button>
          </div>
          {navItems.map((item) => (
            <button key={item.id} type="button" onClick={() => go(item.id)}>{item.label}</button>
          ))}
          <span style={{ marginTop: "auto", fontSize: 12.5, color: "var(--muted)" }} dir="ltr">{CLINIC.phone}</span>
        </div>
      </div>

      <main id="top">
        {view === "home" ? (
          <Home bookings={bookings} onBook={(serviceId) => go("book", { serviceId })} onGoAdmin={() => go("admin")} />
        ) : null}

        {view === "book" ? (
          <Book
            bookings={bookings}
            initialService={initialService}
            notify={notify}
            onBackHome={() => go("home")}
            onBooked={(booking) => {
              refresh();
              setLastBooking(booking);
              go("confirm");
            }}
          />
        ) : null}

        {view === "confirm" && lastBooking ? (
          <Confirmation
            booking={lastBooking}
            notify={notify}
            onRefresh={refresh}
            onHome={() => go("home")}
            onNew={() => go("book")}
          />
        ) : null}

        {view === "admin" ? (
          <Admin
            bookings={bookings}
            admin={admin}
            loading={false}
            notify={notify}
            onRefresh={refresh}
            onSignedIn={(session) => setAdmin(session)}
            onSignedOut={() => setAdmin(null)}
          />
        ) : null}
      </main>

      <footer className="site-foot">
        <div className="shell inner">
          <div>
            <strong>{CLINIC.name}</strong> · {CLINIC.address}
          </div>
          <div>{CLINIC.hours} · {CLINIC.note}</div>
          <div dir="ltr">{CLINIC.phone}</div>
        </div>
      </footer>

      <Toasts items={toasts} onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))} />
    </>
  );
}
