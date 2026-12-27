import { useEffect, useRef } from "react";
import ProductArt from "./ProductArt.jsx";
import { money } from "../lib/format.js";
import { FREE_SHIPPING_FROM } from "../lib/cart.js";

export default function CartDrawer({ open, summary, onClose, onSetQty, onRemove, onCheckout, onContinue }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("no-scroll");
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("no-scroll");
    };
  }, [open, onClose]);

  const remaining = FREE_SHIPPING_FROM - summary.subtotal;

  return (
    <div className={`drawer ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <div className="drawer-scrim" onClick={onClose} />

      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        ref={panelRef}
      >
        <header className="drawer-head">
          <h2>Your cart{summary.count > 0 ? ` (${summary.count})` : ""}</h2>
          <button type="button" className="icon-button" onClick={onClose} ref={closeRef} aria-label="Close cart">
            ✕
          </button>
        </header>

        {summary.items.length === 0 ? (
          <div className="drawer-empty">
            <p>Your cart is empty.</p>
            <button type="button" className="btn btn-ghost" onClick={onContinue}>
              Browse products
            </button>
          </div>
        ) : (
          <>
            <div className="drawer-lines">
              {summary.items.map((item) => (
                <div className="line" key={item.id}>
                  <div className="line-art">
                    <ProductArt product={item.product} />
                  </div>

                  <div className="line-main">
                    <p className="line-name">{item.product.name}</p>
                    <p className="line-unit">{money(item.product.price)} each</p>

                    <div className="line-controls">
                      <div className="stepper stepper-sm" role="group" aria-label={`Quantity for ${item.product.name}`}>
                        <button
                          type="button"
                          onClick={() => onSetQty(item.id, item.qty - 1)}
                          aria-label={`Decrease quantity of ${item.product.name}`}
                        >
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => onSetQty(item.id, item.qty + 1)}
                          disabled={item.qty >= item.product.stock}
                          aria-label={`Increase quantity of ${item.product.name}`}
                        >
                          +
                        </button>
                      </div>
                      <button type="button" className="link-danger" onClick={() => onRemove(item.id)}>
                        Remove
                      </button>
                    </div>
                  </div>

                  <p className="line-total">{money(item.lineTotal)}</p>
                </div>
              ))}
            </div>

            <footer className="drawer-foot">
              {remaining > 0 ? (
                <p className="ship-hint">
                  Add {money(remaining)} more for free delivery.
                </p>
              ) : (
                <p className="ship-hint is-free">Free delivery applied.</p>
              )}

              <dl className="totals">
                <div>
                  <dt>Subtotal</dt>
                  <dd>{money(summary.subtotal)}</dd>
                </div>
                <div>
                  <dt>Delivery</dt>
                  <dd>{summary.shipping === 0 ? "Free" : money(summary.shipping)}</dd>
                </div>
                <div className="totals-grand">
                  <dt>Total</dt>
                  <dd>{money(summary.total)}</dd>
                </div>
              </dl>

              <button type="button" className="btn btn-primary btn-block" onClick={onCheckout}>
                Checkout
              </button>
              <button type="button" className="btn btn-ghost btn-block" onClick={onContinue}>
                Continue shopping
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
