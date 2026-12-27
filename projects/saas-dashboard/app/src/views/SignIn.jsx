import { useState } from "react";
import { defaultCredentials, signIn, signUp } from "../lib/store.js";

export default function SignIn({ onSignedIn }) {
  const credentials = defaultCredentials();
  const [mode, setMode] = useState("signin");
  const [form, setForm] = useState({ name: "", email: credentials.email, password: credentials.password });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setFormError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (mode === "signup" && form.name.trim().length < 2) nextErrors.name = "Tell us what to call you.";
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(form.email.trim())) nextErrors.email = "That email address does not look right.";
    if (form.password.length < 8) nextErrors.password = "Use at least 8 characters.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setBusy(true);
    setFormError("");
    try {
      const user = mode === "signin"
        ? await signIn(form.email, form.password)
        : await signUp({ name: form.name, email: form.email, password: form.password });
      onSignedIn(user);
    } catch (error) {
      setFormError(error.message || "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <section className="auth-art">
        <div className="auth-brand">
          <span className="mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path d="M5 18V7l7 6 7-6v11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          </span>
          Meridian
        </div>

        <div>
          <h1>Every number on this page comes from your accounts.</h1>
          <p>
            Recurring revenue, churn and account health for a subscription business, in one workspace your
            revenue team can open on a Monday morning.
          </p>
          <ul>
            <li>
              <svg viewBox="0 0 24 24" width="15" height="15"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Monthly recurring revenue built from the accounts that were live that month
            </li>
            <li>
              <svg viewBox="0 0 24 24" width="15" height="15"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Churn, net retention and average revenue per account, calculated the same way
            </li>
            <li>
              <svg viewBox="0 0 24 24" width="15" height="15"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Owners, invites and roles for the people who look after those accounts
            </li>
          </ul>
        </div>

        <p className="quote">Built for teams of three to thirty who would rather read one screen than five spreadsheets.</p>
      </section>

      <section className="auth-form">
        <div className="auth-card">
          <h2>{mode === "signin" ? "Sign in to Meridian" : "Create your account"}</h2>
          <p className="sub">
            {mode === "signin"
              ? "Use your work email to open the workspace."
              : "You join the workspace as a member; an owner can raise your access later."}
          </p>

          {formError ? <p className="form-error" role="alert">{formError}</p> : null}

          <form onSubmit={submit} noValidate>
            {mode === "signup" ? (
              <div className={`field ${errors.name ? "has-error" : ""}`}>
                <label htmlFor="name">Full name</label>
                <input id="name" value={form.name} onChange={update("name")} autoComplete="name" placeholder="Nour Salem" />
                {errors.name ? <span className="error">{errors.name}</span> : null}
              </div>
            ) : null}

            <div className={`field ${errors.email ? "has-error" : ""}`}>
              <label htmlFor="email">Work email</label>
              <input id="email" type="email" value={form.email} onChange={update("email")} autoComplete="email" />
              {errors.email ? <span className="error">{errors.email}</span> : null}
            </div>

            <div className={`field ${errors.password ? "has-error" : ""}`}>
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={form.password} onChange={update("password")} autoComplete={mode === "signin" ? "current-password" : "new-password"} />
              {errors.password ? <span className="error">{errors.password}</span> : null}
            </div>

            <button type="submit" className="btn btn-accent" style={{ width: "100%", minHeight: 42 }} disabled={busy}>
              {busy ? "Checking…" : mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          <p className="auth-note">
            The workspace for this browser is already set up with 64 accounts, a five-person team and twelve
            months of history. The sign-in form is filled in for you.
          </p>

          <p className="auth-switch">
            {mode === "signin" ? (
              <>
                New to the team?{" "}
                <button type="button" onClick={() => { setMode("signup"); setFormError(""); }}>Create an account</button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button type="button" onClick={() => { setMode("signin"); setFormError(""); }}>Sign in</button>
              </>
            )}
          </p>
        </div>
      </section>
    </div>
  );
}
