import { useState } from "react";
import { validateCoupon } from "../lib/api.js";
import ProductArt from "./ProductArt.jsx";
import { money } from "../lib/format.js";

const governorates = [
  "Alexandria",
  "Cairo",
  "Giza",
  "Port Said",
  "Suez",
  "Dakahlia",
  "Sharqia",
  "Beheira",
  "Minya",
  "Assiut",
  "Luxor",
  "Aswan"
];

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  governorate: "Alexandria",
  notes: "",
  payment: "cod"
};

export default function Checkout({ summary, user, onBack, onPlaceOrder }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);
  const [coupon, setCoupon] = useState({ code: "", applied: null, message: "", busy: false });

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = "Please enter a valid email address.";
    if (form.phone.replace(/[^\d]/g, "").length < 9) next.phone = "Please enter a phone number.";
    if (form.address.trim().length < 6) next.address = "Please enter the street and building number.";
    if (form.city.trim().length < 2) next.city = "Please enter your city or district.";
    return next;
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = document.querySelector(".field.has-error input, .field.has-error textarea");
      first?.focus();
      return;
    }

    setPlacing(true);
    // The order goes to the API, which checks it again and works out the money.
    const result = await onPlaceOrder({ customer: form, payment: form.payment, coupon: coupon.applied ? coupon.applied.code : null });
    if (result && result.ok === false) {
      setPlacing(false);
      if (result.fields) setErrors(result.fields);
      if (result.signIn) {
        setErrors({ form: "Your session has ended. Sign in again to place the order." });
      }
    }
  };

  const applyCoupon = async (event) => {
    event.preventDefault();
    const code = coupon.code.trim();
    if (code === "") {
      setCoupon((current) => ({ ...current, applied: null, message: "" }));
      return;
    }
    setCoupon((current) => ({ ...current, busy: true, message: "" }));
    try {
      const result = await validateCoupon(code);
      if (result.valid) {
        setCoupon({ code: result.code, applied: result, message: `${result.percent}% off applied`, busy: false });
      } else {
        setCoupon((current) => ({ ...current, applied: null, message: result.message || "That code is not valid.", busy: false }));
      }
    } catch {
      setCoupon((current) => ({ ...current, applied: null, message: "Could not check that code right now.", busy: false }));
    }
  };

  const discount = coupon.applied ? Math.round((summary.subtotal * coupon.applied.percent) / 100) : 0;
  const estimatedTotal = Math.max(0, summary.subtotal - discount) + summary.shipping;

  return (
    <section className="checkout">
      <button type="button" className="back" onClick={onBack}>
        ← Back to store
      </button>

      <h2>Checkout</h2>
      <p className="lede">
        Signed in as <strong>{user ? user.email : "—"}</strong>. The order is checked and priced by the
        API, and kept against your account. No payment is taken.
      </p>

      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={submit} noValidate>
          <fieldset>
            <legend>Delivery details</legend>

            <div className={`field ${errors.name ? "has-error" : ""}`}>
              <label htmlFor="name">Full name</label>
              <input id="name" value={form.name} onChange={update("name")} autoComplete="name" />
              {errors.name ? <p className="error">{errors.name}</p> : null}
            </div>

            <div className="field-row">
              <div className={`field ${errors.email ? "has-error" : ""}`}>
                <label htmlFor="email">Email</label>
                <input id="email" type="email" value={form.email} onChange={update("email")} autoComplete="email" />
                {errors.email ? <p className="error">{errors.email}</p> : null}
              </div>

              <div className={`field ${errors.phone ? "has-error" : ""}`}>
                <label htmlFor="phone">Phone</label>
                <input id="phone" value={form.phone} onChange={update("phone")} autoComplete="tel" placeholder="01x xxxx xxxx" />
                {errors.phone ? <p className="error">{errors.phone}</p> : null}
              </div>
            </div>

            <div className={`field ${errors.address ? "has-error" : ""}`}>
              <label htmlFor="address">Street and building</label>
              <input id="address" value={form.address} onChange={update("address")} autoComplete="street-address" />
              {errors.address ? <p className="error">{errors.address}</p> : null}
            </div>

            <div className="field-row">
              <div className={`field ${errors.city ? "has-error" : ""}`}>
                <label htmlFor="city">City or district</label>
                <input id="city" value={form.city} onChange={update("city")} autoComplete="address-level2" />
                {errors.city ? <p className="error">{errors.city}</p> : null}
              </div>

              <div className="field">
                <label htmlFor="governorate">Governorate</label>
                <select id="governorate" value={form.governorate} onChange={update("governorate")}>
                  {governorates.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="notes">Delivery notes (optional)</label>
              <textarea id="notes" rows="2" value={form.notes} onChange={update("notes")} placeholder="Landmark, floor, best time to call" />
            </div>
          </fieldset>

          <fieldset>
            <legend>Payment</legend>

            <label className="radio">
              <input type="radio" name="payment" value="cod" checked={form.payment === "cod"} onChange={update("payment")} />
              <span>
                <strong>Cash on delivery</strong>
                <em>Pay the courier when the order arrives.</em>
              </span>
            </label>

            <label className="radio">
              <input type="radio" name="payment" value="card" checked={form.payment === "card"} onChange={update("payment")} />
              <span>
                <strong>Card (demo)</strong>
                <em>No card details are collected and no charge is made.</em>
              </span>
            </label>
          </fieldset>

          {errors.form ? <p className="form-notice">{errors.form}</p> : null}

          <button type="submit" className="btn btn-primary btn-block" disabled={placing}>
            {placing ? "Placing order…" : `Place order · ${money(summary.total)}`}
          </button>
        </form>

        <aside className="checkout-summary" aria-label="Order summary">
          <h3>Order summary</h3>

          <ul className="summary-lines">
            {summary.items.map((item) => (
              <li key={item.id}>
                <div className="summary-art">
                  <ProductArt product={item.product} />
                </div>
                <div>
                  <p className="summary-name">{item.product.name}</p>
                  <p className="summary-meta">
                    {item.qty} × {money(item.product.price)}
                  </p>
                </div>
                <p className="summary-total">{money(item.lineTotal)}</p>
              </li>
            ))}
          </ul>

          <form className="coupon" onSubmit={applyCoupon}>
            <div className="coupon-row">
              <input
                value={coupon.code}
                onChange={(event) => setCoupon((current) => ({ ...current, code: event.target.value }))}
                placeholder="Discount code"
                aria-label="Discount code"
              />
              <button type="submit" className="btn btn-ghost btn-sm" disabled={coupon.busy}>
                {coupon.busy ? "…" : "Apply"}
              </button>
            </div>
            {coupon.message ? (
              <p className={`coupon-note ${coupon.applied ? "ok" : "bad"}`}>{coupon.message}</p>
            ) : (
              <p className="fine-print">Try NILE10 for 10% off. The server checks the code and the total.</p>
            )}
          </form>

          <dl className="totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{money(summary.subtotal)}</dd>
            </div>
            {discount > 0 ? (
              <div className="is-discount">
                <dt>Discount ({coupon.applied.code})</dt>
                <dd>−{money(discount)}</dd>
              </div>
            ) : null}
            <div>
              <dt>Delivery</dt>
              <dd>{summary.shipping === 0 ? "Free" : money(summary.shipping)}</dd>
            </div>
            <div className="totals-grand">
              <dt>Total</dt>
              <dd>{money(estimatedTotal)}</dd>
            </div>
          </dl>

          <p className="fine-print">Prices include VAT. Delivery is free on orders over EGP 1,500.</p>
        </aside>
      </div>
    </section>
  );
}
