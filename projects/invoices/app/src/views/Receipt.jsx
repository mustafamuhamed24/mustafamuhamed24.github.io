import { PAYMENTS, SHOP, arabicFull, arabicTime, money, num } from "../lib/data.js";

export default function Receipt({ invoice, onBack, notify }) {
  const date = new Date(invoice.at);
  const pieces = invoice.items.reduce((sum, line) => sum + line.qty, 0);

  const print = () => {
    window.print();
  };

  return (
    <div className="receipt-screen">
      <div className="receipt-actions">
        <button type="button" className="btn btn-ghost" onClick={onBack}>رجوع</button>
        <div className="spacer" />
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            print();
            notify("اختار «حفظ كـ PDF» من نافذة الطباعة");
          }}
        >
          حفظ PDF
        </button>
        <button type="button" className="btn btn-primary" onClick={print}>طباعة الفاتورة</button>
      </div>

      <article className="receipt" aria-label={`فاتورة رقم ${invoice.number}`}>
        <header className="receipt-head">
          <div>
            <h1>{SHOP.name}</h1>
            <p>{SHOP.tagline}</p>
            <p>{SHOP.address}</p>
            <p dir="ltr" className="ltr-line">{SHOP.phone}</p>
          </div>
          <div className="receipt-meta">
            <strong>فاتورة #{invoice.number}</strong>
            <span>{arabicFull(date)}</span>
            <span>{arabicTime(date)}</span>
            <span>الكاشير: {invoice.cashier}</span>
          </div>
        </header>

        <div className="receipt-parties">
          <span>العميل: {invoice.customer || "عميل نقدي"}</span>
          <span>طريقة الدفع: {PAYMENTS.find((entry) => entry.id === invoice.payment)?.label}</span>
          <span>الرقم الضريبي: {SHOP.taxId}</span>
        </div>

        <table className="receipt-table">
          <thead>
            <tr>
              <th>الصنف</th>
              <th>الكمية</th>
              <th>السعر</th>
              <th>الإجمالي</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((line) => (
              <tr key={line.id}>
                <td>{line.name}</td>
                <td>{num(line.qty)} {line.unit}</td>
                <td>{money(line.price)}</td>
                <td>{money(line.price * line.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="receipt-totals">
          <div>
            <span>عدد الأصناف</span>
            <strong>{num(pieces)} قطعة</strong>
          </div>
          <div>
            <span>الإجمالي قبل الخصم</span>
            <strong>{money(invoice.subtotal)}</strong>
          </div>
          {invoice.discount > 0 ? (
            <div>
              <span>الخصم</span>
              <strong>− {money(invoice.discount)}</strong>
            </div>
          ) : null}
          <div className="receipt-grand">
            <span>الإجمالي المستحق</span>
            <strong>{money(invoice.total)}</strong>
          </div>
        </div>

        <footer className="receipt-foot">
          <p>شكرًا لتعاملكم مع {SHOP.name}. الاستبدال خلال ٣ أيام بالفاتورة.</p>
          <p className="muted">فاتورة إلكترونية صادرة من دفتر المحل · {SHOP.phone}</p>
        </footer>
      </article>
    </div>
  );
}
