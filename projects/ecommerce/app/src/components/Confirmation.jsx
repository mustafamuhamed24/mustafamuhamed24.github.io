import { money } from "../lib/format.js";

export default function Confirmation({ order, onBackToStore, onOrders }) {
  return (
    <section className="confirmation">
      <div className="confirmation-card">
        <span className="tick" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>

        <h2>Order placed</h2>
        <p className="confirmation-lede">
          Thanks{order.customer ? `, ${order.customer.split(" ")[0]}` : ""}. This is a demo order, so nothing was
          charged and nothing will be delivered.
        </p>

        <dl className="order-facts">
          <div>
            <dt>Order number</dt>
            <dd>{order.number}</dd>
          </div>
          <div>
            <dt>Items</dt>
            <dd>{order.count}</dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd>{money(order.total)}</dd>
          </div>
          <div>
            <dt>Payment</dt>
            <dd>{order.payment === "cod" ? "Cash on delivery" : "Card (demo)"}</dd>
          </div>
          <div>
            <dt>Delivery to</dt>
            <dd>
              {order.governorate}
              {order.email ? ` · ${order.email}` : ""}
            </dd>
          </div>
        </dl>

        <p className="confirmation-note">
          {order.source === "api"
            ? "The order number and the total came back from the API, which priced it from its own catalogue and stored it in D1."
            : "The API was unreachable, so this order was put together in the browser and was not stored."}
        </p>

        <div className="confirmation-actions">
          {onOrders ? (
            <button type="button" className="btn btn-primary" onClick={onOrders}>
              View my orders
            </button>
          ) : null}
          <button type="button" className={onOrders ? "btn btn-ghost" : "btn btn-primary"} onClick={onBackToStore}>
            Back to the store
          </button>
        </div>
      </div>
    </section>
  );
}
