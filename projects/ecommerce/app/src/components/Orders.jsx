import { money } from "../lib/format.js";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function Orders({ orders, loading, error, onRetry, onStore, onOpenOrder }) {
  return (
    <section className="orders">
      <button type="button" className="back" onClick={onStore}>
        ← All products
      </button>

      <h2>My orders</h2>
      <p className="lede">Orders placed with this account, newest first. They are stored by the API in D1.</p>

      {loading ? (
        <div className="grid" aria-hidden="true">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="skeleton" style={{ height: 150 }} key={index} />
          ))}
        </div>
      ) : null}

      {error && !loading ? (
        <div className="empty">
          <h3>Could not load your orders</h3>
          <p>{error}</p>
          <button type="button" className="btn btn-ghost" onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : null}

      {!loading && !error && orders.length === 0 ? (
        <div className="empty">
          <h3>No orders yet</h3>
          <p>When you place an order it will show up here with its number, items and total.</p>
          <button type="button" className="btn btn-primary" onClick={onStore}>
            Start shopping
          </button>
        </div>
      ) : null}

      {!loading && !error && orders.length > 0 ? (
        <ul className="order-list">
          {orders.map((order) => (
            <li className="order-card" key={order.id}>
              <div className="order-head">
                <div>
                  <p className="order-number">{order.number}</p>
                  <p className="order-date">
                    {dateFormat.format(new Date(order.createdAt))} · {order.itemCount}{" "}
                    {order.itemCount === 1 ? "item" : "items"}
                  </p>
                </div>
                <span className="status-pill" data-status={order.status}>
                  {order.status}
                </span>
              </div>

              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.id}>
                    <span>
                      {item.name} <span className="order-qty">× {item.qty}</span>
                    </span>
                    <span>{money(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>

              <div className="order-total">
                <span>{order.payment === "cod" ? "Cash on delivery" : "Card (demo)"}</span>
                <strong>{money(order.total)}</strong>
              </div>

              <div className="order-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => onOpenOrder(order)}>
                  View order
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
