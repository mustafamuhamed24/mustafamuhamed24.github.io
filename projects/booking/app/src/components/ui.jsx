import { STATUSES } from "../lib/data.js";

export function StatusBadge({ status }) {
  const meta = STATUSES[status] || { label: status, tone: "done" };
  return <span className={`badge ${meta.tone}`}>{meta.label}</span>;
}

export function Toasts({ items, onDismiss }) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {items.map((toast) => (
        <div className={`toast ${toast.tone === "bad" ? "bad" : ""}`} key={toast.id}>
          <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" style={{ flex: "none", marginTop: 2 }}>
            {toast.tone === "bad"
              ? <path d="M12 7v6m0 4h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
              : <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
          </svg>
          <span>{toast.message}</span>
          <button type="button" onClick={() => onDismiss(toast.id)} aria-label="إغلاق">✕</button>
        </div>
      ))}
    </div>
  );
}

export function Empty({ title, body, action }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <p>{body}</p>
      {action ? <div style={{ marginTop: 14 }}>{action}</div> : null}
    </div>
  );
}
