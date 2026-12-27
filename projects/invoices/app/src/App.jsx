import { useCallback, useEffect, useRef, useState } from "react";
import { SHOP, arabicFull, countWord, dayKey, money, num } from "./lib/data.js";
import * as store from "./lib/store.js";
import { ErrorState, Skeleton, Toasts } from "./components/ui.jsx";
import SignIn from "./views/SignIn.jsx";
import POS from "./views/POS.jsx";
import Items from "./views/Items.jsx";
import Reports from "./views/Reports.jsx";
import Receipt from "./views/Receipt.jsx";

const TABS = [
  { id: "pos", label: "الكاشير", icon: "▤" },
  { id: "items", label: "الأصناف", icon: "▥" },
  { id: "reports", label: "التقرير", icon: "◔" }
];

export default function App() {
  const [session, setSession] = useState(() => store.currentSession());
  const [db, setDb] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("pos");
  const [receipt, setReceipt] = useState(null);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const notify = useCallback((text, tone = "ok") => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), 4200);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const workspace = await store.loadWorkspace();
      setDb(workspace);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session) load();
  }, [session, load]);

  const signIn = async (email, password) => {
    const next = await store.signIn(email, password);
    setSession(next);
  };

  const signOut = () => {
    store.signOut();
    setSession(null);
    setDb(null);
    setTab("pos");
  };

  const createInvoice = async (payload) => {
    const invoice = await store.createInvoice({ ...payload, cashier: SHOP.owner });
    setDb((prev) => ({
      ...prev,
      invoices: [invoice, ...prev.invoices],
      items: prev.items.map((item) => {
        const line = invoice.items.find((entry) => entry.id === item.id);
        return line ? { ...item, stock: Math.max(0, item.stock - line.qty) } : item;
      })
    }));
    setReceipt(invoice);
    return invoice;
  };

  const saveItem = async (payload) => {
    const items = await store.saveItem(payload);
    setDb((prev) => ({ ...prev, items }));
  };

  const restockItem = async (id, qty) => {
    const items = await store.restockItem(id, qty);
    setDb((prev) => ({ ...prev, items }));
  };

  const removeItem = async (id) => {
    const items = await store.removeItem(id);
    setDb((prev) => ({ ...prev, items }));
  };

  if (!session) {
    return (
      <>
        <SignIn onSignIn={signIn} />
        <Toasts items={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((toast) => toast.id !== id))} />
      </>
    );
  }

  const today = dayKey(new Date());
  const todayInvoices = db ? db.invoices.filter((invoice) => dayKey(new Date(invoice.at)) === today) : [];
  const todayTotal = todayInvoices.reduce((sum, invoice) => sum + invoice.total, 0);

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">د</span>
          <span className="brand-text">
            <strong>{SHOP.name}</strong>
            <span>دفتر المحل</span>
          </span>
        </div>

        <nav className="tabs" aria-label="أقسام الدفتر">
          {TABS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className="tab"
              aria-current={tab === entry.id && !receipt ? "page" : undefined}
              onClick={() => {
                setReceipt(null);
                setTab(entry.id);
              }}
            >
              <span className="tab-icon" aria-hidden="true">{entry.icon}</span>
              {entry.label}
            </button>
          ))}
        </nav>

        <div className="topbar-side">
          {db ? (
            <span className="today-chip">
              <span>النهاردة</span>
              <strong>{money(todayTotal)}</strong>
              <span className="muted">· {countWord(todayInvoices.length)}</span>
            </span>
          ) : null}
          <div className="user">
            <span className="avatar" aria-hidden="true">{SHOP.owner.slice(0, 1)}</span>
            <span className="user-text">
              <strong>{SHOP.owner}</strong>
              <span>صاحب المحل</span>
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={signOut}>خروج</button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : loading || !db ? (
          <div className="stack">
            <div className="page-head">
              <div>
                <h1>بيفتح الدفتر…</h1>
                <p className="muted">{arabicFull(new Date())}</p>
              </div>
            </div>
            <div className="stat-grid">
              {[0, 1, 2, 3].map((index) => (
                <div className="stat-card" key={index}>
                  <Skeleton rows={2} />
                </div>
              ))}
            </div>
            <div className="panel">
              <Skeleton rows={6} />
            </div>
          </div>
        ) : receipt ? (
          <Receipt invoice={receipt} onBack={() => setReceipt(null)} notify={notify} />
        ) : tab === "pos" ? (
          <POS items={db.items} onCreate={createInvoice} notify={notify} />
        ) : tab === "items" ? (
          <Items items={db.items} onSave={saveItem} onRestock={restockItem} onRemove={removeItem} notify={notify} />
        ) : (
          <Reports invoices={db.invoices} onOpen={(invoice) => setReceipt(invoice)} />
        )}
      </main>

      {!receipt ? (
        <nav className="bottom-nav" aria-label="أقسام الدفتر">
          {TABS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-current={tab === entry.id ? "page" : undefined}
              onClick={() => setTab(entry.id)}
            >
              <span aria-hidden="true">{entry.icon}</span>
              {entry.label}
            </button>
          ))}
        </nav>
      ) : null}

      <Toasts items={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((toast) => toast.id !== id))} />
    </div>
  );
}
