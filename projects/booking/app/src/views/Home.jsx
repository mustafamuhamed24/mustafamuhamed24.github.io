import { CLINIC, SERVICES, STAFF, arabicDate, money, minutesToLabel, nextAvailableDay, timeLabel, dayKey, parseDay, arabicDay } from "../lib/data.js";

export default function Home({ bookings, onBook, onGoAdmin }) {
  const nextDay = nextAvailableDay({ service: SERVICES[1], bookings });
  const nextLabel = nextDay
    ? `${arabicDay(parseDay(nextDay))} ${arabicDate(parseDay(nextDay))}`
    : "اتصل بينا";

  return (
    <>
      <section className="hero">
        <div className="shell hero-grid">
          <div>
            <span className="eyebrow">
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="12" cy="10" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
              </svg>
              سموحة، الإسكندرية
            </span>
            <h1>ارجع لحركتك الطبيعية<br /><span>موعد واحد كل مرة</span></h1>
            <p className="lede">
              مركز حركة للعلاج الطبيعي والتأهيل. اختار الخدمة والمعالج والوقت اللي يناسبك في أربع خطوات،
              وهنأكد لك الموعد على الواتساب والإيميل في نفس اللحظة.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary" onClick={() => onBook()}>احجز موعدك</button>
              <a className="btn" href="#services">شوف الخدمات</a>
            </div>
            <div className="hero-facts">
              <div>
                <strong>{CLINIC.hours}</strong>
                ساعات العمل
              </div>
              <div>
                <strong>{CLINIC.address}</strong>
                العنوان
              </div>
              <div>
                <strong dir="ltr">{CLINIC.phone}</strong>
                للحجز والاستفسار
              </div>
            </div>
          </div>

          <div className="hero-card">
            <h2>أقرب ميعاد متاح</h2>
            <p className="sub">جلسة علاج طبيعي · ٤٥ دقيقة</p>
            <div className="next">
              <span className="dot" aria-hidden="true" />
              <div>
                <strong>{nextLabel}</strong>
                <span>في المواعيد الصباحية والمسائية</span>
              </div>
            </div>
            <ul className="mini-list">
              <li>
                <svg viewBox="0 0 24 24" width="15" height="15"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                تأكيد فوري على الواتساب والإيميل
              </li>
              <li>
                <svg viewBox="0 0 24 24" width="15" height="15"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                إلغاء أو تغيير الموعد قبل ٦ ساعات
              </li>
              <li>
                <svg viewBox="0 0 24 24" width="15" height="15"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                الدفع في المركز أو بتحويل
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section" id="services">
        <div className="shell">
          <div className="section-head">
            <div>
              <h2>الخدمات</h2>
              <p>كل خدمة بوقت محدد وسعر واضح، وتقدر تحجزها مع المعالج اللي تختاره.</p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => onBook()}>احجز من هنا</button>
          </div>

          <div className="services">
            {SERVICES.map((service) => (
              <article className="service" key={service.id}>
                <h3>{service.name}</h3>
                <p>{service.summary}</p>
                <div className="meta">
                  <span>{minutesToLabel(service.minutes)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="price">{money(service.price)}</span>
                </div>
                <div className="row">
                  <span className="meta">{service.staffIds.length} معالج متاح</span>
                  <button type="button" className="btn btn-sm" onClick={() => onBook(service.id)}>احجز</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "#fbf7ef" }} id="team">
        <div className="shell">
          <div className="section-head">
            <div>
              <h2>الفريق</h2>
              <p>ثلاثة معالجين، كل واحد ليه تخصص، وتقدر تختار اللي تريح لك معاه.</p>
            </div>
          </div>
          <div className="team">
            {STAFF.map((member) => (
              <article className="person" key={member.id}>
                <span className="avatar" aria-hidden="true">{member.name.split(" ")[1]?.[0] || "ح"}</span>
                <div>
                  <h3>{member.name}</h3>
                  <p className="title">{member.title}</p>
                  <p>{member.focus} · خبرة {member.years} سنوات</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <h2>إزاي الحجز بيمشي</h2>
              <p>أربع خطوات، دقيقتين، ومن غير مكالمات.</p>
            </div>
          </div>
          <div className="steps">
            <div className="step-card">
              <span className="num">١</span>
              <h3>اختار الخدمة</h3>
              <p>تقييم أولي، جلسة علاج، مساج، تأهيل، أو زيارة منزلية.</p>
            </div>
            <div className="step-card">
              <span className="num">٢</span>
              <h3>اختار الميعاد</h3>
              <p>المواعيد المتاحة قدامك بالأيام والساعات، والمحجوز مش بيظهر.</p>
            </div>
            <div className="step-card">
              <span className="num">٣</span>
              <h3>اكتب بياناتك</h3>
              <p>الاسم ورقم الموبايل، وأي ملاحظة تحب المعالج يعرفها.</p>
            </div>
            <div className="step-card">
              <span className="num">٤</span>
              <h3>استلم التأكيد</h3>
              <p>رقم الحجز ورسالة تأكيد على الواتساب والإيميل.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <div className="hero-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, flexWrap: "wrap" }}>
            <div>
              <h2>جاهز تبدأ؟</h2>
              <p className="sub">أقرب ميعاد متاح {nextLabel}. الحجز بياخد دقيقتين.</p>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", position: "relative", zIndex: 1 }}>
              <button type="button" className="btn btn-clay" onClick={() => onBook()}>احجز موعدك</button>
              <button type="button" className="btn" style={{ background: "transparent", color: "#f4efe3", borderColor: "rgba(255,255,255,0.3)" }} onClick={onGoAdmin}>
                لوحة الاستقبال
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
