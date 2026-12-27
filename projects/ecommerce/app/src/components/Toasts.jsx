export default function Toasts({ toasts, onDismiss, onAction }) {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div className="toast" key={toast.id}>
          <span>{toast.message}</span>
          {toast.actionLabel ? (
            <button type="button" onClick={() => onAction(toast)}>
              {toast.actionLabel}
            </button>
          ) : (
            <button type="button" onClick={() => onDismiss(toast.id)} aria-label="Dismiss">
              ✕
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
