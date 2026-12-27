import { useEffect } from "react";

const moneyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

export const money = (value) => moneyFormat.format(Math.round(value || 0));

export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export const relativeTime = (iso) => {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export const dateLabel = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

export function Avatar({ name, tone = 1, size }) {
  return (
    <span className={`avatar tone-${tone}`} style={size ? { width: size, height: size, fontSize: size / 2.6 } : undefined} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function StatusBadge({ status }) {
  const label = {
    active: "Active",
    trialing: "Trial",
    past_due: "Past due",
    churned: "Churned"
  }[status] || status;
  return <span className={`badge ${status}`}>{label}</span>;
}

export function Health({ value }) {
  const tone = value >= 70 ? "good" : value >= 45 ? "mid" : "bad";
  return (
    <span className="health" title={`Health score ${value}`}>
      <span className="bar">
        <span className={tone} style={{ width: `${Math.max(6, Math.min(100, value))}%` }} />
      </span>
      {value}
    </span>
  );
}

export function Skeleton({ height = 16, width = "100%", radius = 10, style }) {
  return <span className="skeleton" style={{ display: "block", height, width, borderRadius: radius, ...style }} />;
}

export function KpiSkeletons({ count = 4 }) {
  return Array.from({ length: count }).map((_, index) => (
    <div className="card kpi" key={index}>
      <Skeleton height={12} width="45%" />
      <Skeleton height={26} width="60%" />
      <Skeleton height={11} width="35%" />
    </div>
  ));
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div style={{ padding: "6px 0" }}>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} style={{ display: "flex", gap: 14, padding: "14px 18px", alignItems: "center" }}>
          <Skeleton height={34} width={34} radius={999} />
          <Skeleton height={13} width="22%" />
          <Skeleton height={13} width="14%" />
          <Skeleton height={13} width="12%" style={{ marginLeft: "auto" }} />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, body, action }) {
  return (
    <div className="empty">
      <span className="icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22">
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 16l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
      <h4>{title}</h4>
      <p>{body}</p>
      {action}
    </div>
  );
}

export function Switch({ checked, onChange, label }) {
  return (
    <button type="button" className="switch" aria-pressed={checked} aria-label={label} onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}

export function Toasts({ items, onDismiss }) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {items.map((toast) => (
        <div className={`toast ${toast.tone === "bad" ? "bad" : ""}`} key={toast.id}>
          <span className="tick" aria-hidden="true">
            {toast.tone === "bad" ? (
              <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 7v6m0 4h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
          </span>
          <span>{toast.message}</span>
          <button type="button" onClick={() => onDismiss(toast.id)} aria-label="Dismiss">✕</button>
        </div>
      ))}
    </div>
  );
}

export function Drawer({ open, onClose, title, subtitle, children, footer, labelledBy }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div className={`drawer ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <div className="drawer-scrim" onClick={onClose} />
      <aside className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
        <div className="drawer-head">
          <div>
            <h2 id={labelledBy}>{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <button type="button" className="icon-button" style={{ marginLeft: "auto" }} onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="drawer-body">{children}</div>
        {footer ? <div className="drawer-foot">{footer}</div> : null}
      </aside>
    </div>
  );
}
