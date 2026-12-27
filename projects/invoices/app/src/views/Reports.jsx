import { useMemo, useState } from "react";
import { PAYMENTS, arabicFull, arabicTime, dayKey, lastDays, money, num, parseDay } from "../lib/data.js";
import { invoicesForDay, paymentMix, summarise, topItems } from "../lib/store.js";
import { Empty } from "../components/ui.jsx";

export default function Reports({ invoices, onOpen }) {
  const [day, setDay] = useState(dayKey(new Date()));

  const dayInvoices = useMemo(() => invoicesForDay(invoices, day), [invoices, day]);
  const stats = useMemo(() => summarise(dayInvoices), [dayInvoices]);
  const mix = useMemo(() => paymentMix(dayInvoices), [dayInvoices]);
  const best = useMemo(() => topItems(dayInvoices, 5), [dayInvoices]);
  const week = useMemo(
    () =>
      lastDays(7).map((date) => {
        const key = dayKey(date);
        const total = invoicesForDay(invoices, key).reduce((sum, invoice) => sum + invoice.total, 0);
        return { date, key, total };
      }),
    [invoices]
  );
  const weekMax = Math.max(...week.map((entry) => entry.total), 1);
  const mixMax = Math.max(mix.cash, mix.card, mix.wallet, 1);

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <h1>تقرير اليوم</h1>
          <p className="muted">{arabicFull(parseDay(day))}</p>
        </div>
        <label className="date-pick">
          <span>اليوم</span>
          <input type="date" value={day} onChange={(event) => setDay(event.target.value)} />
        </label>
      </header>

      <div className="stat-grid">
        <div className="stat-card">
          <span>مبيعات اليوم</span>
          <strong>{money(stats.total)}</strong>
          <small>{num(stats.units)} قطعة خرجت من المحل</small>
        </div>
        <div className="stat-card">
          <span>عدد الفواتير</span>
          <strong>{num(stats.count)}</strong>
          <small>{stats.count ? `آخر فاتورة #${dayInvoices[0]?.number}` : "لسه مفيش فواتير"}</small>
        </div>
        <div className="stat-card">
          <span>متوسط الفاتورة</span>
          <strong>{money(stats.average)}</strong>
          <small>على مدار اليوم</small>
        </div>
        <div className="stat-card">
          <span>الربح التقديري</span>
          <strong>{money(stats.profit)}</strong>
          <small>بعد خصم التكلفة</small>
        </div>
      </div>

      <div className="report-grid">
        <section className="panel">
          <h2>آخر ٧ أيام</h2>
          <p className="bars-note">إجمالي الأسبوع {money(week.reduce((sum, entry) => sum + entry.total, 0))}</p>
          <div className="bars">
            {week.map((entry) => (
              <div className={`bar-col${entry.key === day ? " active" : ""}`} key={entry.key}>
                <span className="bar-value">{entry.total ? money(entry.total) : "—"}</span>
                <span className="bar" style={{ height: `${Math.max(6, (entry.total / weekMax) * 100)}%` }} />
                <span className="bar-label">{entry.date.getDate()}/{entry.date.getMonth() + 1}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>طرق الدفع</h2>
          <div className="mix">
            {PAYMENTS.map((entry) => (
              <div className="mix-row" key={entry.id}>
                <span className="mix-label">{entry.label}</span>
                <span className="mix-track">
                  <span className="mix-fill" style={{ width: `${(mix[entry.id] / mixMax) * 100}%` }} />
                </span>
                <span className="mix-value">{money(mix[entry.id])}</span>
              </div>
            ))}
          </div>
          <h2 className="mt">أكتر الأصناف مبيعًا</h2>
          {best.length ? (
            <ol className="best">
              {best.map((entry) => (
                <li key={entry.id}>
                  <span className="best-name">{entry.name}</span>
                  <span className="best-qty">{num(entry.qty)} قطعة · </span>
                  <span className="best-rev">{money(entry.revenue)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted small-note">مفيش مبيعات في اليوم ده.</p>
          )}
        </section>
      </div>

      <section className="panel">
        <h2>فواتير اليوم</h2>
        {dayInvoices.length ? (
          <div className="invoice-list">
            <div className="invoice-head">
              <span>الفاتورة</span>
              <span>الوقت</span>
              <span>الأصناف</span>
              <span>الدفع</span>
              <span>الإجمالي</span>
              <span aria-hidden="true" />
            </div>
            {dayInvoices.map((invoice) => (
              <div className="invoice-row" key={invoice.id}>
                <span className="num">#{invoice.number}</span>
                <span>{arabicTime(new Date(invoice.at))}</span>
                <span className="muted">{num(invoice.items.reduce((sum, line) => sum + line.qty, 0))} قطعة</span>
                <span>{PAYMENTS.find((entry) => entry.id === invoice.payment)?.label}</span>
                <strong>{money(invoice.total)}</strong>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => onOpen(invoice)}>عرض</button>
              </div>
            ))}
          </div>
        ) : (
          <Empty title="مفيش فواتير في اليوم ده" note="اختار يوم تاني من فوق، أو ابدأ فاتورة من الكاشير." />
        )}
      </section>
    </div>
  );
}
