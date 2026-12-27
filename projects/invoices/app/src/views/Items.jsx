import { useMemo, useState } from "react";
import { CATEGORIES, UNITS, money, num } from "../lib/data.js";
import { Empty } from "../components/ui.jsx";

const blank = { name: "", barcode: "", category: CATEGORIES[0], unit: UNITS[0], price: "", cost: "", stock: "" };

export default function Items({ items, onSave, onRestock, onRemove, notify }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [dialog, setDialog] = useState(null);
  const [form, setForm] = useState(blank);
  const [restockQty, setRestockQty] = useState("10");
  const [confirmId, setConfirmId] = useState(null);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items
      .filter((item) => (category === "all" ? true : item.category === category))
      .filter((item) =>
        term ? item.name.toLowerCase().includes(term) || item.barcode.includes(term) : true
      );
  }, [items, query, category]);

  const stockValue = items.reduce((sum, item) => sum + item.cost * item.stock, 0);
  const lowCount = items.filter((item) => item.stock <= 5).length;

  const openNew = () => {
    setForm(blank);
    setDialog({ mode: "new" });
  };

  const openEdit = (item) => {
    setForm({
      name: item.name,
      barcode: item.barcode,
      category: item.category,
      unit: item.unit,
      price: String(item.price),
      cost: String(item.cost),
      stock: String(item.stock)
    });
    setDialog({ mode: "edit", item });
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await onSave({ ...form, id: dialog?.item?.id });
      notify(dialog?.mode === "edit" ? "الصنف اتحدّث" : "الصنف اتضاف للمخزن");
      setDialog(null);
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const submitRestock = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await onRestock(dialog.item.id, restockQty);
      notify(`اتضاف ${num(restockQty)} ${dialog.item.unit} لمخزون «${dialog.item.name}»`);
      setDialog(null);
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const doRemove = async () => {
    try {
      await onRemove(confirmId);
      notify("الصنف اتشال من القايمة");
      setConfirmId(null);
    } catch (error) {
      notify(error.message, "error");
    }
  };

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <h1>الأصناف والمخزون</h1>
          <p className="muted">كل صنف بسعره وتكلفته والكمية اللي في الرف.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>+ صنف جديد</button>
      </header>

      <div className="stat-strip">
        <div className="stat-mini">
          <span>عدد الأصناف</span>
          <strong>{num(items.length)}</strong>
        </div>
        <div className="stat-mini">
          <span>قيمة المخزون بالتكلفة</span>
          <strong>{money(stockValue)}</strong>
        </div>
        <div className={`stat-mini${lowCount ? " warn" : ""}`}>
          <span>محتاج توريد</span>
          <strong>{num(lowCount)}</strong>
        </div>
      </div>

      <div className="toolbar">
        <div className="pos-search small">
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث بالاسم أو الباركود"
            aria-label="بحث في الأصناف"
          />
        </div>
        <div className="chips">
          <button type="button" className="chip" aria-pressed={category === "all"} onClick={() => setCategory("all")}>
            الكل
          </button>
          {CATEGORIES.map((entry) => (
            <button key={entry} type="button" className="chip" aria-pressed={category === entry} onClick={() => setCategory(entry)}>
              {entry}
            </button>
          ))}
        </div>
      </div>

      {filtered.length ? (
        <div className="table">
          <div className="table-head">
            <span>الصنف</span>
            <span>الفئة</span>
            <span>سعر البيع</span>
            <span>التكلفة</span>
            <span>المخزون</span>
            <span aria-hidden="true" />
          </div>
          {filtered.map((item) => (
            <div className="table-row" key={item.id}>
              <div className="cell-main">
                <strong>{item.name}</strong>
                <span className="barcode" dir="ltr">{item.barcode}</span>
              </div>
              <span className="cell cat">{item.category}</span>
              <span className="cell">{money(item.price)}</span>
              <span className="cell muted">{money(item.cost)}</span>
              <span className={`cell stock-cell${item.stock <= 0 ? " out" : item.stock <= 5 ? " low" : ""}`}>
                {item.stock > 0 ? `${num(item.stock)} ${item.unit}` : "خلص"}
              </span>
              <div className="row-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDialog({ mode: "restock", item })}>
                  توريد
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEdit(item)}>تعديل</button>
                <button type="button" className="icon-btn" onClick={() => setConfirmId(item.id)} aria-label={`حذف ${item.name}`}>×</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty
          title="مفيش صنف مطابق"
          note="غيّر كلمة البحث أو ضيف الصنف من زرار «صنف جديد»."
          action={<button type="button" className="btn btn-ghost" onClick={openNew}>إضافة صنف</button>}
        />
      )}

      {dialog ? (
        <div className="modal-wrap" role="dialog" aria-modal="true" aria-label={dialog.mode === "restock" ? "توريد صنف" : "بيانات الصنف"}>
          <div className="modal">
            {dialog.mode === "restock" ? (
              <form onSubmit={submitRestock}>
                <h3>توريد «{dialog.item.name}»</h3>
                <p className="muted">المخزون الحالي {num(dialog.item.stock)} {dialog.item.unit}.</p>
                <label className="field">
                  <span>الكمية الداخلة</span>
                  <input type="number" min="1" step="1" value={restockQty} onChange={(event) => setRestockQty(event.target.value)} required />
                </label>
                <div className="modal-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setDialog(null)}>إلغاء</button>
                  <button type="submit" className="btn btn-primary" disabled={busy}>إضافة للمخزون</button>
                </div>
              </form>
            ) : (
              <form onSubmit={submitForm}>
                <h3>{dialog.mode === "edit" ? "تعديل صنف" : "صنف جديد"}</h3>
                <label className="field">
                  <span>اسم الصنف</span>
                  <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
                </label>
                <div className="grid-2">
                  <label className="field">
                    <span>الباركود</span>
                    <input dir="ltr" value={form.barcode} onChange={(event) => setForm({ ...form, barcode: event.target.value })} placeholder="6221…" />
                  </label>
                  <label className="field">
                    <span>الفئة</span>
                    <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                      {CATEGORIES.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
                    </select>
                  </label>
                  <label className="field">
                    <span>سعر البيع</span>
                    <input type="number" min="0" step="0.5" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required />
                  </label>
                  <label className="field">
                    <span>التكلفة</span>
                    <input type="number" min="0" step="0.5" value={form.cost} onChange={(event) => setForm({ ...form, cost: event.target.value })} />
                  </label>
                  <label className="field">
                    <span>الكمية</span>
                    <input type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} />
                  </label>
                  <label className="field">
                    <span>الوحدة</span>
                    <select value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })}>
                      {UNITS.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
                    </select>
                  </label>
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setDialog(null)}>إلغاء</button>
                  <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "بيحفظ…" : "حفظ"}</button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}

      {confirmId ? (
        <div className="modal-wrap" role="dialog" aria-modal="true" aria-label="تأكيد الحذف">
          <div className="modal narrow">
            <h3>تشيل الصنف من القايمة؟</h3>
            <p className="muted">الفواتير القديمة مش هتتأثر، بس الصنف مش هيظهر في الكاشير تاني.</p>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setConfirmId(null)}>رجوع</button>
              <button type="button" className="btn btn-danger" onClick={doRemove}>حذف الصنف</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
