import { useMemo, useRef, useState } from "react";
import { CATEGORIES, PAYMENTS, money, num } from "../lib/data.js";
import { Empty } from "../components/ui.jsx";

export default function POS({ items, onCreate, notify }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState("");
  const [payment, setPayment] = useState("cash");
  const [customer, setCustomer] = useState("");
  const [busy, setBusy] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const searchRef = useRef(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items
      .filter((item) => (category === "all" ? true : item.category === category))
      .filter((item) =>
        term ? item.name.toLowerCase().includes(term) || item.barcode.includes(term) : true
      );
  }, [items, query, category]);

  const lines = cart
    .map((line) => {
      const item = items.find((entry) => entry.id === line.id);
      return item ? { ...line, item } : null;
    })
    .filter(Boolean);

  const subtotal = lines.reduce((sum, line) => sum + line.item.price * line.qty, 0);
  const off = Math.min(Number(discount) || 0, subtotal);
  const total = subtotal - off;
  const pieces = lines.reduce((sum, line) => sum + line.qty, 0);

  const add = (item) => {
    if (item.stock <= 0) {
      notify(`«${item.name}» خلص من المخزون`, "error");
      return;
    }
    setCart((prev) => {
      const found = prev.find((line) => line.id === item.id);
      if (found) {
        if (found.qty + 1 > item.stock) {
          notify(`المخزون المتاح من «${item.name}» ${num(item.stock)} ${item.unit} بس`, "error");
          return prev;
        }
        return prev.map((line) => (line.id === item.id ? { ...line, qty: line.qty + 1 } : line));
      }
      return [...prev, { id: item.id, qty: 1 }];
    });
  };

  const bump = (id, delta) => {
    setCart((prev) =>
      prev
        .map((line) => {
          if (line.id !== id) return line;
          const item = items.find((entry) => entry.id === id);
          const next = line.qty + delta;
          if (item && next > item.stock) {
            notify(`المخزون المتاح ${num(item.stock)} بس`, "error");
            return line;
          }
          return { ...line, qty: next };
        })
        .filter((line) => line.qty > 0)
    );
  };

  const remove = (id) => setCart((prev) => prev.filter((line) => line.id !== id));

  const onSearchKey = (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    const byBarcode = items.find((item) => item.barcode === term);
    const target = byBarcode || filtered[0];
    if (!target) {
      notify("مفيش صنف بالكود أو الاسم ده", "error");
      return;
    }
    add(target);
    setQuery("");
    searchRef.current?.focus();
  };

  const submit = async () => {
    if (!lines.length) {
      notify("الفاتورة فاضية", "error");
      return;
    }
    setBusy(true);
    try {
      const invoice = await onCreate({
        items: lines.map((line) => ({ id: line.id, qty: line.qty })),
        discount: off,
        payment,
        customer
      });
      setCart([]);
      setDiscount("");
      setCustomer("");
      setPayment("cash");
      setSheetOpen(false);
      notify(`الفاتورة #${invoice.number} اتسجلت`);
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pos">
      <section className="pos-pick">
        <div className="pos-search">
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onSearchKey}
            placeholder="ابحث بالاسم أو امسح الباركود ثم Enter"
            aria-label="بحث عن صنف"
          />
          {query ? (
            <button type="button" className="clear" onClick={() => setQuery("")} aria-label="مسح البحث">×</button>
          ) : null}
          <span className="enter-hint" aria-hidden="true">Enter ⏎</span>
        </div>

        <div className="chips" role="tablist" aria-label="الفئات">
          <button type="button" className="chip" aria-pressed={category === "all"} onClick={() => setCategory("all")}>
            كل الأصناف
          </button>
          {CATEGORIES.map((entry) => (
            <button
              key={entry}
              type="button"
              className="chip"
              aria-pressed={category === entry}
              onClick={() => setCategory(entry)}
            >
              {entry}
            </button>
          ))}
        </div>

        {filtered.length ? (
          <div className="item-grid">
            {filtered.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`item-card${item.stock <= 0 ? " out" : ""}${item.stock > 0 && item.stock <= 5 ? " low" : ""}`}
                onClick={() => add(item)}
              >
                <span className="item-name">{item.name}</span>
                <span className="item-meta">
                  <span className="price">{money(item.price)}</span>
                  <span className="stock">{item.stock > 0 ? `${num(item.stock)} ${item.unit}` : "خلص"}</span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <Empty title="مفيش صنف بالاسم ده" note="جرّب كلمة أقصر أو امسح الباركود تاني." />
        )}
      </section>

      <aside className={`cart${sheetOpen ? " is-open" : ""}`} aria-label="الفاتورة الحالية">
        <div className="cart-head">
          <h2>الفاتورة الحالية</h2>
          <span className="cart-count">{pieces ? `${num(pieces)} قطعة` : "فاضية"}</span>
          <button type="button" className="cart-close" onClick={() => setSheetOpen(false)} aria-label="إغلاق الفاتورة">×</button>
        </div>

        <div className="cart-lines">
          {lines.length ? (
            lines.map((line) => (
              <div className="cart-line" key={line.id}>
                <div className="line-main">
                  <strong>{line.item.name}</strong>
                  <span className="line-price">{money(line.item.price)} × {num(line.qty)}</span>
                </div>
                <div className="line-side">
                  <div className="stepper">
                    <button type="button" onClick={() => bump(line.id, -1)} aria-label={`تقليل ${line.item.name}`}>−</button>
                    <span>{num(line.qty)}</span>
                    <button type="button" onClick={() => bump(line.id, 1)} aria-label={`زيادة ${line.item.name}`}>+</button>
                  </div>
                  <span className="line-total">{money(line.item.price * line.qty)}</span>
                  <button type="button" className="line-remove" onClick={() => remove(line.id)} aria-label={`حذف ${line.item.name}`}>×</button>
                </div>
              </div>
            ))
          ) : (
            <Empty title="الفاتورة فاضية" note="اختار صنف من القايمة أو امسح الباركود." />
          )}
        </div>

        <div className="cart-foot">
          <label className="field tight">
            <span>اسم العميل (اختياري)</span>
            <input value={customer} onChange={(event) => setCustomer(event.target.value)} placeholder="عميل نقدي" />
          </label>
          <label className="field tight">
            <span>خصم</span>
            <input
              type="number"
              min="0"
              step="0.5"
              value={discount}
              onChange={(event) => setDiscount(event.target.value)}
              placeholder="0"
            />
          </label>
          <div className="pay-row" role="group" aria-label="طريقة الدفع">
            {PAYMENTS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className="pay"
                aria-pressed={payment === entry.id}
                onClick={() => setPayment(entry.id)}
              >
                {entry.label}
              </button>
            ))}
          </div>
          <dl className="totals">
            <div>
              <dt>الإجمالي قبل الخصم</dt>
              <dd>{money(subtotal)}</dd>
            </div>
            {off > 0 ? (
              <div className="discount-row">
                <dt>الخصم</dt>
                <dd>− {money(off)}</dd>
              </div>
            ) : null}
            <div className="grand">
              <dt>الإجمالي</dt>
              <dd>{money(total)}</dd>
            </div>
          </dl>
          <button type="button" className="btn btn-primary btn-block btn-lg" onClick={submit} disabled={busy || !lines.length}>
            {busy ? "بيسجل…" : "إتمام البيع"}
          </button>
        </div>
      </aside>

      <div className="cart-bar">
        <button type="button" onClick={() => setSheetOpen(true)}>
          <span>{lines.length ? `${num(pieces)} قطعة` : "الفاتورة فاضية"}</span>
          <strong>{money(total)}</strong>
        </button>
      </div>
      {sheetOpen ? <div className="scrim" onClick={() => setSheetOpen(false)} /> : null}
    </div>
  );
}
