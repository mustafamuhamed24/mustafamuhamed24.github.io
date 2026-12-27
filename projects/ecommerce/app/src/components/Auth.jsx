import { useState } from "react";
import { signIn, signUp } from "../lib/api.js";

const demoAccount = { email: "demo@nilemarket.test", password: "demo1234" };

export default function Auth({ mode, onMode, onSignedIn, onCancel }) {
  const isSignUp = mode === "signup";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice("");
  };

  const run = async (kind, credentials) => {
    setBusy(kind);
    setErrors({});
    setNotice("");
    try {
      const user = isSignUp && kind === "form" ? await signUp(credentials) : await signIn(credentials);
      onSignedIn(user);
    } catch (error) {
      if (error.fields) {
        setErrors(error.fields);
      } else if (error.status === 401) {
        setErrors({ password: "That email and password do not match." });
      } else {
        setNotice("The API is not answering right now. Try again in a moment.");
      }
    } finally {
      setBusy("");
    }
  };

  const submit = (event) => {
    event.preventDefault();
    if (isSignUp) {
      run("form", { name: form.name, email: form.email, password: form.password });
    } else {
      run("form", { email: form.email, password: form.password });
    }
  };

  return (
    <section className="auth">
      <div className="auth-card">
        <p className="eyebrow">{isSignUp ? "New account" : "Welcome back"}</p>
        <h2>{isSignUp ? "Create an account" : "Sign in"}</h2>
        <p className="auth-lede">
          {isSignUp
            ? "An account keeps your cart and your orders. It is a demo, so use any email you like."
            : "Sign in to place an order and to see the orders you have already placed."}
        </p>

        <form onSubmit={submit} noValidate>
          {isSignUp ? (
            <div className={`field ${errors.name ? "has-error" : ""}`}>
              <label htmlFor="auth-name">Name</label>
              <input id="auth-name" value={form.name} onChange={update("name")} autoComplete="name" />
              {errors.name ? <p className="error">{errors.name}</p> : null}
            </div>
          ) : null}

          <div className={`field ${errors.email ? "has-error" : ""}`}>
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              value={form.email}
              onChange={update("email")}
              autoComplete="email"
              placeholder="you@example.com"
            />
            {errors.email ? <p className="error">{errors.email}</p> : null}
          </div>

          <div className={`field ${errors.password ? "has-error" : ""}`}>
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              value={form.password}
              onChange={update("password")}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              placeholder={isSignUp ? "At least 8 characters" : ""}
            />
            {errors.password ? <p className="error">{errors.password}</p> : null}
          </div>

          {notice ? <p className="form-notice">{notice}</p> : null}

          <button type="submit" className="btn btn-primary btn-block" disabled={busy !== ""}>
            {busy === "form" ? "One moment…" : isSignUp ? "Create account" : "Sign in"}
          </button>
        </form>

        <div className="auth-alt">
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => run("demo", demoAccount)}
            disabled={busy !== ""}
          >
            {busy === "demo" ? "Signing in…" : "Try the demo account"}
          </button>
          <p className="auth-hint">demo@nilemarket.test · demo1234</p>
        </div>

        <p className="auth-switch">
          {isSignUp ? "Already have an account?" : "No account yet?"}{" "}
          <button type="button" onClick={() => onMode(isSignUp ? "signin" : "signup")}>
            {isSignUp ? "Sign in" : "Create one"}
          </button>
        </p>

        {onCancel ? (
          <button type="button" className="link-quiet" onClick={onCancel}>
            ← Back to the store
          </button>
        ) : null}
      </div>
    </section>
  );
}
