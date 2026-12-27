import { useEffect, useState } from "react";
import { advanceOrder, fetchOrder } from "../lib/api.js";
import { money } from "../lib/format.js";

const STEPS = [
  { key: "received", label: "Order received" },
  { key: "packing", label: "Packing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" }
];

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit"
});

export default function OrderDetail({ order: initial, onBack, onToast }) {
  const [order, setOrder] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchOrder(initial.id)
      .then((fresh) => {
        if (!cancelled) setOrder(fresh);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initial.id]);

  const index = STEPS.findIndex((step) => step.key === order.status);
  const next = STEPS[index + 1];

  const advance = async () => {
    if (!next) return;
    setBusy(true);
    try {
      const updated = await advanceOrder(order.id, next.key);
      setOrder(updated);
      onToast(`Order marked as ${next.key}`);
    } catch (error) {
      onToast(error.status === 409 ? "That step is not allowed" : "Could not update the order");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="orders">
      <button type="button" className="back" onClick={onBack}>
        ← My orders
      </button>

      <div className="order-detail-head">
        <div>
          <p className="card-cat">Order</p>
          <h2 style={{ margin: "4px 0 6px" }}>{order.number}</h2>
          <p className="order-date">
            Placed {dateFormat.format(new Date(order.createdAt))} · {order.payment === "cod" ? "cash on delivery" : "card (demo)"}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span className="status-pill" data-status={order.status}>{order.status}</span>
          {next ? (
            <button type="button" className="btn btn-dark btn-sm" onClick={advance} disabled={busy}>
              {busy ? "Updating…" : `Mark as ${next.key}`}
            </button>
          ) : null}
        </div>
      </div>

      <ol className="timeline">
        {STEPS.map((step, position) => (
          <li
            key={step.key}
            className={position < index ? "is-done" : position === index ? "is-current" : ""}
          >
            {step.label}
          </li>
        ))}
      </ol>

      <div className="order-panel">
        <h3>Items</h3>
        <ul className="detail-lines">
          {order.items.map((item) => (
            <li key={item.id}>
              <span>{item.name}</span>
              <span className="mono">{item.qty} × {money(item.price)}</span>
              <span className="mono">{money(item.lineTotal)}</span>
            </li>
          ))}
        </ul>

        <dl className="totals" style={{ marginTop: 16 }}>
          <div>
            <dt>Subtotal</dt>
            <dd>{money(order.subtotal)}</dd>
          </div>
          {order.discount > 0 ? (
            <div className="is-discount">
              <dt>Discount{order.coupon ? ` (${order.coupon})` : ""}</dt>
              <dd>−{money(order.discount)}</dd>
            </div>
          ) : null}
          <div>
            <dt>Delivery</dt>
            <dd>{order.shipping === 0 ? "Free" : money(order.shipping)}</dd>
          </div>
          <div className="totals-grand">
            <dt>Total</dt>
            <dd>{money(order.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="order-panel">
        <h3>Delivery</h3>
        <p style={{ margin: 0, fontSize: 13.5, color: "#33443c", lineHeight: 1.7 }}>
          {order.customer.name}
          <br />
          {order.customer.address}
          <br />
          {order.customer.city}, {order.customer.governorate}
          <br />
          {order.customer.phone} · {order.customer.email}
        </p>
      </div>
    </section>
  );
}
