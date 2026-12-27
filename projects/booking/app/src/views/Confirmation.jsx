import { useState } from "react";
import { CLINIC, arabicFullDate, money, serviceById, staffById, timeLabel, endTime } from "../lib/data.js";
import { cancelBooking } from "../lib/store.js";
import { StatusBadge } from "../components/ui.jsx";

function icsFor(booking) {
  const service = serviceById(booking.serviceId);
  const [year, month, day] = booking.day.split("-");
  const [hour, minute] = booking.time.split(":");
  const start = `${year}${month}${day}T${hour}${minute}00`;
  const end = `${year}${month}${day}T${endTime(booking.time, service.minutes).replace(":", "")}00`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "BEGIN:VEVENT",
    `UID:${booking.code}@haraka.clinic`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${service.name} — ${CLINIC.name}`,
    `LOCATION:${CLINIC.address}`,
    `DESCRIPTION:رقم الحجز ${booking.code}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
}

export default function Confirmation({ booking, onNew, onHome, onRefresh, notify }) {
  const [status, setStatus] = useState(booking.status);
  const [busy, setBusy] = useState(false);
  const service = serviceById(booking.serviceId);
  const staff = staffById(booking.staffId);

  const download = () => {
    const blob = new Blob([icsFor(booking)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${booking.code}.ics`;
    link.click();
    URL.revokeObjectURL(url);
    notify("تم تنزيل الموعد للتقويم");
  };

  const cancel = async () => {
    setBusy(true);
    try {
      await cancelBooking(booking.id);
      setStatus("cancelled");
      onRefresh();
      notify("تم إلغاء الموعد");
    } catch (error) {
      notify("مقدرناش نلغي الموعد، جرّب تاني", "bad");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="confirm">
      <div className="shell">
        <div className="confirm-card">
          <span className="tick" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28">
              <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h1>تم حجز الموعد</h1>
          <p>هنستناك في {CLINIC.name}، {CLINIC.address}. رقم الحجز بتاعك:</p>
          <div className="confirm-code">{booking.code}</div>
          <p style={{ fontSize: 13 }}><StatusBadge status={status} /></p>

          <div className="receipt">
            <div><span>الخدمة</span><strong>{service.name}</strong></div>
            <div><span>الميعاد</span><strong>{arabicFullDate(booking.day)} · {timeLabel(booking.time)}</strong></div>
            <div><span>المعالج</span><strong>{staff ? staff.name : "أي معالج متاح"}</strong></div>
            <div><span>الاسم</span><strong>{booking.name}</strong></div>
            <div><span>الموبايل</span><strong dir="ltr">{booking.phone}</strong></div>
            <div><span>السعر</span><strong>{money(service.price)}</strong></div>
          </div>

          <div className="mock-note">
            <h4>رسالة الواتساب</h4>
            <p>
              أهلاً {booking.name.split(" ")[0]}، تم تأكيد موعدك في {CLINIC.name}: {service.name} يوم {arabicFullDate(booking.day)} الساعة {timeLabel(booking.time)}.
              رقم الحجز {booking.code}. للتغيير أو الإلغاء اتصل على {CLINIC.phone}.
            </p>
          </div>
          {booking.email ? (
            <div className="mock-note" style={{ background: "#fbf7ef", borderColor: "#e8ddc9" }}>
              <h4 style={{ color: "var(--clay)" }}>إيميل التأكيد إلى {booking.email}</h4>
              <p>الموضوع: تأكيد موعد {booking.code} — {CLINIC.name}</p>
            </div>
          ) : null}

          <div className="confirm-actions">
            <button type="button" className="btn btn-primary" onClick={download}>أضف للتقويم</button>
            <button type="button" className="btn" onClick={onNew}>حجز موعد تاني</button>
            <button type="button" className="btn btn-ghost" onClick={cancel} disabled={busy || status === "cancelled"}>
              {status === "cancelled" ? "الموعد ملغي" : busy ? "بيلغي…" : "إلغاء الموعد"}
            </button>
          </div>

          <p style={{ marginTop: 20, fontSize: 13 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onHome}>رجوع للرئيسية</button>
          </p>
        </div>
      </div>
    </section>
  );
}
