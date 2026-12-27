export function Toasts({ items, onDismiss }) {
  if (!items.length) return null;
  return (
    <div className="toasts" role="status" aria-live="polite">
      {items.map((toast) => (
        <div key={toast.id} className={`toast ${toast.tone || "ok"}`}>
          <span className="toast-mark" aria-hidden="true">{toast.tone === "error" ? "!" : "✓"}</span>
          <span className="toast-text">{toast.text}</span>
          <button type="button" className="toast-close" onClick={() => onDismiss(toast.id)} aria-label="إغلاق">×</button>
        </div>
      ))}
    </div>
  );
}

export function Empty({ title, note, action }) {
  return (
    <div className="empty">
      <span className="empty-mark" aria-hidden="true">◍</span>
      <strong>{title}</strong>
      {note ? <p>{note}</p> : null}
      {action}
    </div>
  );
}

export function Skeleton({ rows = 5 }) {
  return (
    <div className="skeleton" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <span key={index} style={{ width: `${88 - index * 7}%` }} />
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="empty error">
      <span className="empty-mark" aria-hidden="true">!</span>
      <strong>حصلت مشكلة في تحميل الدفتر</strong>
      <p>{message || "جرّب تاني بعد لحظة."}</p>
      {onRetry ? <button type="button" className="btn btn-primary" onClick={onRetry}>إعادة المحاولة</button> : null}
    </div>
  );
}
