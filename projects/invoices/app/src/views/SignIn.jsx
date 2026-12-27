import { useState } from "react";
import { OWNER, SHOP } from "../lib/data.js";

export default function SignIn({ onSignIn }) {
  const [email, setEmail] = useState(OWNER.email);
  const [password, setPassword] = useState(OWNER.password);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSignIn(email, password);
    } catch (signInError) {
      setError(signInError.message);
      setBusy(false);
    }
  };

  return (
    <div className="signin">
      <div className="signin-brand">
        <span className="brand-mark" aria-hidden="true">د</span>
        <h1>دفتر المحل</h1>
        <p className="signin-tag">{SHOP.tagline} · {SHOP.address}</p>
        <ul className="signin-points">
          <li>فاتورة في أقل من عشر ثواني، بالبحث أو الباركود</li>
          <li>مخزون بيتخصم لوحده مع كل فاتورة</li>
          <li>تقرير يومي بالمبيعات والربح وأكتر الأصناف</li>
        </ul>
        <div className="signin-shop">
          <strong>{SHOP.name}</strong>
          <span>{SHOP.phone}</span>
        </div>
      </div>

      <form className="signin-form" onSubmit={submit}>
        <h2>دخول صاحب المحل</h2>
        <p className="muted">الدفتر خاص بمحل واحد. الدخول ببريد المحل.</p>
        <label className="field">
          <span>البريد الإلكتروني</span>
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />
        </label>
        <label className="field">
          <span>كلمة المرور</span>
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? "بيدخل…" : "دخول"}
        </button>
        <p className="signin-hint">بيانات المحل محفوظة على الجهاز ده، والدخول بيفضل شغال ١٤ يوم.</p>
      </form>
    </div>
  );
}
