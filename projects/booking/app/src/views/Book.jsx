import { useEffect, useMemo, useState } from "react";
import {
  SERVICES, arabicDate, arabicDay, arabicFullDate, dayKey, money, minutesToLabel,
  nextAvailableDay, parseDay, serviceById, slotsFor, staffById, staffForService, timeLabel, endTime
} from "../lib/data.js";
import { createBooking } from "../lib/store.js";
import { Empty } from "../components/ui.jsx";

const STEPS = ["الخدمة", "الميعاد", "بياناتك", "التأكيد"];

export default function Book({ bookings, initialService, onBooked, notify, onBackHome }) {
  const [step, setStep] = useState(1);
  const [serviceId, setServiceId] = useState(initialService || "session");
  const [staffId, setStaffId] = useState(null);
  const [day, setDay] = useState(null);
  const [time, setTime] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", notes: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");

  const service = serviceById(serviceId);
  const staffOptions = staffForService(service);
  const days = useMemo(() => {
    const list = [];
    const cursor = new Date();
    cursor.setHours(12, 0, 0, 0);
    while (list.length < 14) {
      if (cursor.getDay() !== 5) list.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    return list;
  }, []);

  useEffect(() => {
    if (staffId && !service.staffIds.includes(staffId)) setStaffId(null);
  }, [serviceId]);

  useEffect(() => {
    setTime(null);
    // أول يوم فيه مواعيد كفاية، عشان اليوم الحالي لو قرب يخلص ما يبقاش الافتراضي
    let chosen = null;
    const cursor = new Date();
    cursor.setHours(12, 0, 0, 0);
    for (let index = 0; index < 14 && !chosen; index += 1) {
      if (cursor.getDay() !== 5) {
        const key = dayKey(cursor);
        if (slotsFor({ day: key, service, staffId, bookings }).length >= 4) chosen = key;
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    setDay(chosen || nextAvailableDay({ service, staffId, bookings }));
  }, [serviceId, staffId]);

  const slots = day ? slotsFor({ day, service, staffId, bookings }) : [];

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setFormError("");
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 3) next.name = "اكتب الاسم بالكامل.";
    if (!/^01[0-9]{9}$/.test(form.phone.replace(/\s/g, ""))) next.phone = "رقم الموبايل لازم يبدأ بـ 01 ويكون 11 رقم.";
    if (form.email && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(form.email)) next.email = "الإيميل مش مظبوط.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const confirm = async () => {
    if (!validate()) {
      setStep(3);
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      const booking = await createBooking({
        serviceId,
        staffId: staffId || slots.find((slot) => slot.time === time)?.staffIds[0] || staffOptions[0].id,
        day,
        time,
        name: form.name.trim(),
        phone: form.phone.replace(/\s/g, ""),
        email: form.email.trim(),
        notes: form.notes.trim()
      });
      notify("تم تأكيد الموعد وإرسال الرسائل");
      onBooked(booking);
    } catch (error) {
      setFormError(error.message);
      if (error.code === "slot_taken") {
        setTime(null);
        setStep(2);
      }
    } finally {
      setBusy(false);
    }
  };

  const chosenStaff = staffId ? staffById(staffId) : (time ? staffById(slots.find((slot) => slot.time === time)?.staffIds[0]) : null);

  return (
    <section className="booking">
      <div className="shell">
        <div className="stepper" aria-label="خطوات الحجز">
          {STEPS.map((label, index) => (
            <span key={label} style={{ display: "contents" }}>
              <span className={`step ${step === index + 1 ? "is-active" : ""} ${step > index + 1 ? "is-done" : ""}`}>
                <b>{step > index + 1 ? "✓" : index + 1}</b>
                {label}
              </span>
              {index < STEPS.length - 1 ? <span className="sep" aria-hidden="true" /> : null}
            </span>
          ))}
        </div>

        <div className="booking-grid">
          <div className="panel">
            {step === 1 ? (
              <>
                <h2>اختار الخدمة</h2>
                <p className="hint">كل خدمة ليها مدة وسعر ثابت، وممكن تغيّرها بعدين.</p>
                <div className="choice-grid">
                  {SERVICES.map((option) => (
                    <button
                      type="button"
                      key={option.id}
                      className="choice"
                      aria-pressed={serviceId === option.id}
                      onClick={() => setServiceId(option.id)}
                    >
                      <span className="text">
                        <strong>{option.name}</strong>
                        <span>{option.summary}</span>
                      </span>
                      <span className="price">{money(option.price)}</span>
                      <span className="check" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="13" height="13"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </span>
                    </button>
                  ))}
                </div>
                <div className="wizard-actions">
                  <button type="button" className="btn btn-ghost" onClick={onBackHome}>رجوع</button>
                  <button type="button" className="btn btn-primary" onClick={() => setStep(2)}>التالي: الميعاد</button>
                </div>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <h2>اختار الميعاد</h2>
                <p className="hint">المواعيد المتاحة خلال الأسبوعين الجايين. الجمعة مغلق.</p>

                {staffOptions.length > 1 ? (
                  <div style={{ marginBottom: 18 }}>
                    <p className="hint" style={{ marginBottom: 8 }}>المعالج (اختياري)</p>
                    <div className="staff-pick" role="group" aria-label="اختيار المعالج">
                      <button type="button" className="staff-chip" aria-pressed={!staffId} onClick={() => setStaffId(null)}>
                        <span className="ini" aria-hidden="true">✳</span>
                        <span>
                          <strong>أي معالج متاح</strong>
                          <small>أول ميعاد فاضي مع أي حد من الفريق</small>
                        </span>
                      </button>
                      {staffOptions.map((member) => (
                        <button type="button" key={member.id} className="staff-chip" aria-pressed={staffId === member.id} onClick={() => setStaffId(member.id)}>
                          <span className="ini" aria-hidden="true">{member.name.split(" ")[1]?.[0] || "ح"}</span>
                          <span>
                            <strong>{member.name}</strong>
                            <small>{member.title}</small>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="day-strip" role="group" aria-label="اختيار اليوم">
                  {days.map((date) => {
                    const key = dayKey(date);
                    return (
                      <button
                        type="button"
                        key={key}
                        className="day-chip"
                        aria-pressed={day === key}
                        onClick={() => setDay(key)}
                      >
                        <span>{arabicDay(date)}</span>
                        <strong>{new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "short" }).format(date)}</strong>
                      </button>
                    );
                  })}
                </div>

                {slots.length === 0 ? (
                  <div style={{ marginTop: 16 }}>
                    <Empty
                      title="مفيش مواعيد فاضية في اليوم ده"
                      body="جرّب يوم تاني، أو خلّينا نختار لك أقرب يوم فيه مواعيد."
                      action={
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setDay(nextAvailableDay({ service, staffId, bookings }))}
                        >
                          أقرب يوم متاح
                        </button>
                      }
                    />
                  </div>
                ) : (
                  <div className="slots" role="group" aria-label="المواعيد المتاحة">
                    {slots.map((slot) => (
                      <button
                        type="button"
                        key={slot.time}
                        className="slot"
                        aria-pressed={time === slot.time}
                        onClick={() => setTime(slot.time)}
                      >
                        {timeLabel(slot.time)}
                      </button>
                    ))}
                  </div>
                )}

                <div className="wizard-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>رجوع</button>
                  <button type="button" className="btn btn-primary" onClick={() => setStep(3)} disabled={!time}>التالي: بياناتك</button>
                </div>
              </>
            ) : null}

            {step === 3 ? (
              <>
                <h2>بياناتك</h2>
                <p className="hint">هنبعت التأكيد على الواتساب، والإيميل لو كتبته.</p>

                {formError ? <div className="error-box" role="alert">{formError}</div> : null}

                <form onSubmit={(event) => { event.preventDefault(); setStep(4); }} noValidate>
                  <div className={`field ${errors.name ? "has-error" : ""}`}>
                    <label htmlFor="name">الاسم بالكامل</label>
                    <input id="name" value={form.name} onChange={update("name")} placeholder="مثال: منى عبد الرحمن" autoComplete="name" />
                    {errors.name ? <span className="error">{errors.name}</span> : null}
                  </div>
                  <div className={`field ${errors.phone ? "has-error" : ""}`}>
                    <label htmlFor="phone">رقم الموبايل</label>
                    <input id="phone" value={form.phone} onChange={update("phone")} placeholder="01xxxxxxxxx" inputMode="tel" autoComplete="tel" dir="ltr" />
                    {errors.phone ? <span className="error">{errors.phone}</span> : <span className="help">بنستخدم الرقم للتذكير قبل الموعد.</span>}
                  </div>
                  <div className={`field ${errors.email ? "has-error" : ""}`}>
                    <label htmlFor="email">الإيميل (اختياري)</label>
                    <input id="email" type="email" value={form.email} onChange={update("email")} placeholder="name@example.com" autoComplete="email" dir="ltr" />
                    {errors.email ? <span className="error">{errors.email}</span> : null}
                  </div>
                  <div className="field">
                    <label htmlFor="notes">ملاحظات للمعالج (اختياري)</label>
                    <textarea id="notes" rows={3} value={form.notes} onChange={update("notes")} placeholder="وجع في أسفل الظهر بعد جلوس طويل…" />
                  </div>

                  <div className="wizard-actions">
                    <button type="button" className="btn btn-ghost" onClick={() => setStep(2)}>رجوع</button>
                    <button type="submit" className="btn btn-primary">مراجعة الحجز</button>
                  </div>
                </form>
              </>
            ) : null}

            {step === 4 ? (
              <>
                <h2>راجع الحجز</h2>
                <p className="hint">اتأكد من التفاصيل قبل التأكيد النهائي.</p>

                {formError ? <div className="error-box" role="alert">{formError}</div> : null}

                <div className="receipt">
                  <div><span>الخدمة</span><strong>{service.name} · {minutesToLabel(service.minutes)}</strong></div>
                  <div><span>الميعاد</span><strong>{day ? arabicFullDate(day) : "—"} · {time ? timeLabel(time) : "—"}</strong></div>
                  <div><span>المعالج</span><strong>{chosenStaff ? chosenStaff.name : "أي معالج متاح"}</strong></div>
                  <div><span>الاسم</span><strong>{form.name || "—"}</strong></div>
                  <div><span>الموبايل</span><strong dir="ltr">{form.phone || "—"}</strong></div>
                  <div><span>السعر</span><strong>{money(service.price)}</strong></div>
                </div>

                <div className="wizard-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setStep(3)} disabled={busy}>تعديل البيانات</button>
                  <button type="button" className="btn btn-primary" onClick={confirm} disabled={busy}>
                    {busy ? "بيتأكد…" : "تأكيد الحجز"}
                  </button>
                </div>
              </>
            ) : null}
          </div>

          <aside className="summary" aria-label="ملخص الحجز">
            <h3>ملخص الحجز</h3>
            <div className="rows">
              <div><span>الخدمة</span><strong>{service.name}</strong></div>
              <div><span>المدة</span><strong>{minutesToLabel(service.minutes)}</strong></div>
              <div><span>الميعاد</span><strong>{day ? `${arabicDay(parseDay(day))} ${arabicDate(parseDay(day))}` : "لسه"}</strong></div>
              <div><span>الساعة</span><strong>{time ? `${timeLabel(time)} – ${timeLabel(endTime(time, service.minutes))}` : "لسه"}</strong></div>
              <div><span>المعالج</span><strong>{chosenStaff ? chosenStaff.name : "أي معالج"}</strong></div>
            </div>
            <div className="total">
              <span>الإجمالي</span>
              <span>{money(service.price)}</span>
            </div>
            <p className="note">الدفع في المركز أو بتحويل. تقدر تلغي أو تغيّر الموعد قبل ٦ ساعات من ميعاده.</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
