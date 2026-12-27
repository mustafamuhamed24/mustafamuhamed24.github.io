import { useMemo, useState } from "react";
import { arabicDay, arabicDate, dayKey, parseDay, money, serviceById, staffById, timeLabel } from "../lib/data.js";
import { adminCredentials, signIn, signOut, updateStatus } from "../lib/store.js";
import { Empty, StatusBadge } from "../components/ui.jsx";

export default function Admin({ bookings, admin, onSignedIn, onSignedOut, onRefresh, notify, loading }) {
  const credentials = adminCredentials();
  const [form, setForm] = useState({ email: credentials.email, password: credentials.password });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("today");
  const [query, setQuery] = useState("");

  const today = dayKey(new Date());

  const rows = useMemo(() => {
    const needle = query.trim();
    return bookings
      .filter((booking) => {
        if (tab === "today" && booking.day !== today) return false;
        if (tab === "upcoming" && booking.day < today) return false;
        if (tab === "cancelled" && booking.status !== "cancelled") return false;
        if (needle) {
          const haystack = `${booking.name} ${booking.phone} ${booking.code}`;
          if (!haystack.includes(needle)) return false;
        }
        return true;
      })
      .sort((a, b) => `${a.day} ${a.time}`.localeCompare(`${b.day} ${b.time}`));
  }, [bookings, tab, query, today]);

  const stats = useMemo(() => ({
    today: bookings.filter((booking) => booking.day === today && booking.status !== "cancelled").length,
    upcoming: bookings.filter((booking) => booking.day > today && booking.status !== "cancelled").length,
    completed: bookings.filter((booking) => booking.status === "completed").length,
    cancelled: bookings.filter((booking) => booking.status === "cancelled").length
  }), [bookings, today]);

  const login = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const session = await signIn(form.email, form.password);
      onSignedIn(session);
      notify("أهلاً بيك في لوحة الاستقبال");
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = async (booking, status) => {
    try {
      await updateStatus(booking.id, status);
      onRefresh();
      notify(`تم تحديث حالة ${booking.name}`);
    } catch (updateError) {
      notify("مقدرناش نحدّث الحالة", "bad");
    }
  };

  if (!admin) {
    return (
      <section className="admin">
        <div className="shell">
          <div className="panel admin-login">
            <h2>لوحة الاستقبال</h2>
            <p className="hint">الدخول لفريق المركز فقط: متابعة حجوزات اليوم وتغيير حالتها.</p>
            {error ? <div className="error-box" role="alert">{error}</div> : null}
            <form onSubmit={login}>
              <div className="field">
                <label htmlFor="admin-email">البريد</label>
                <input id="admin-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} dir="ltr" />
              </div>
              <div className="field">
                <label htmlFor="admin-pass">كلمة المرور</label>
                <input id="admin-pass" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} dir="ltr" />
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                {busy ? "بيدخل…" : "دخول"}
              </button>
            </form>
            <p className="note" style={{ marginTop: 14, fontSize: 12.5, color: "var(--muted)" }}>
              بيانات الدخول محفوظة في الفورم لتجربة اللوحة.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="admin">
      <div className="shell">
        <div className="section-head">
          <div>
            <h2>حجوزات المركز</h2>
            <p>{arabicDay(new Date())} {arabicDate(new Date())} · {stats.today} موعد النهاردة</p>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => { signOut(); onSignedOut(); }}>خروج</button>
        </div>

        <div className="stats">
          <div className="stat"><span>مواعيد النهاردة</span><strong>{stats.today}</strong></div>
          <div className="stat"><span>مواعيد قادمة</span><strong>{stats.upcoming}</strong></div>
          <div className="stat"><span>مكتملة</span><strong>{stats.completed}</strong></div>
          <div className="stat"><span>ملغية</span><strong>{stats.cancelled}</strong></div>
        </div>

        <div className="toolbar">
          <div className="tabs">
            <button type="button" aria-pressed={tab === "today"} onClick={() => setTab("today")}>النهاردة</button>
            <button type="button" aria-pressed={tab === "upcoming"} onClick={() => setTab("upcoming")}>قادمة</button>
            <button type="button" aria-pressed={tab === "all"} onClick={() => setTab("all")}>الكل</button>
            <button type="button" aria-pressed={tab === "cancelled"} onClick={() => setTab("cancelled")}>ملغية</button>
          </div>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث بالاسم أو الموبايل أو رقم الحجز"
            aria-label="بحث في الحجوزات"
          />
        </div>

        {loading ? (
          <div className="bookings">
            {[0, 1, 2].map((index) => <span className="skeleton" key={index} style={{ height: 76 }} />)}
          </div>
        ) : rows.length === 0 ? (
          <Empty title="مفيش حجوزات هنا" body="جرّب تبويب تاني أو غيّر كلمة البحث." />
        ) : (
          <div className="bookings">
            {rows.map((booking) => {
              const service = serviceById(booking.serviceId);
              const staff = staffById(booking.staffId);
              return (
                <div className="booking-row" key={booking.id}>
                  <div className="when">
                    <strong>{timeLabel(booking.time)}</strong>
                    <span>{arabicDay(parseDay(booking.day))} {arabicDate(parseDay(booking.day))}</span>
                  </div>
                  <div className="who">
                    <strong>{booking.name} <StatusBadge status={booking.status} /></strong>
                    <span className="svc">{service.name} · {money(service.price)}</span>
                    <span><bdi dir="ltr">{booking.phone}</bdi> · <bdi dir="ltr">{booking.code}</bdi> · {staff ? staff.name : "أي معالج"}</span>
                    {booking.notes ? <span>ملاحظة: {booking.notes}</span> : null}
                  </div>
                  <div className="actions">
                    <select
                      className="select-sm"
                      value={booking.status}
                      onChange={(event) => changeStatus(booking, event.target.value)}
                      aria-label={`حالة حجز ${booking.name}`}
                    >
                      <option value="confirmed">مؤكد</option>
                      <option value="arrived">وصل</option>
                      <option value="completed">مكتمل</option>
                      <option value="no_show">لم يحضر</option>
                      <option value="cancelled">ملغي</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
