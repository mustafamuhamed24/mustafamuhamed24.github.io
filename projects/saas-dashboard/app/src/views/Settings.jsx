import { useState } from "react";
import { exportCsv, updateWorkspace } from "../lib/store.js";
import { Switch, dateLabel } from "../components/ui.jsx";

export default function Settings({ state, user, onToast, onRefresh, onReset }) {
  const isOwner = user.role === "owner";
  const [form, setForm] = useState({
    name: state.workspace.name,
    region: state.workspace.region,
    notifyOnChurn: state.workspace.notifyOnChurn,
    notifyOnPaymentFail: state.workspace.notifyOnPaymentFail,
    weeklyDigest: state.workspace.weeklyDigest
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await updateWorkspace(form);
      onRefresh();
      onToast("Workspace settings saved");
    } catch (error) {
      onToast(error.message || "Could not save", "bad");
    } finally {
      setSaving(false);
    }
  };

  const download = () => {
    const blob = new Blob([exportCsv()], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${state.workspace.name.toLowerCase()}-accounts.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onToast("Accounts exported as CSV");
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Settings</h2>
          <p>Workspace details and what Meridian tells you about.</p>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={download}>Export accounts</button>
          <button type="button" className="btn btn-primary" onClick={save} disabled={!isOwner || saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      <div className="settings-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Workspace</h3>
              <p>How the workspace introduces itself</p>
            </div>
          </div>
          <div className="card-body">
            <div className="field">
              <label htmlFor="ws-name">Workspace name</label>
              <input id="ws-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} disabled={!isOwner} />
            </div>
            <div className="field">
              <label htmlFor="ws-region">Region</label>
              <select id="ws-region" value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })} disabled={!isOwner}>
                <option value="MENA">MENA</option>
                <option value="Europe">Europe</option>
                <option value="North America">North America</option>
                <option value="APAC">APAC</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="ws-currency">Reporting currency</label>
              <input id="ws-currency" value={state.workspace.currency} disabled />
              <span className="hint">Every account is billed in dollars; the workspace reports in one currency.</span>
            </div>
            <p className="auth-note">Created {dateLabel(state.workspace.createdAt)} · {state.customers.length} accounts · {state.users.length} people.</p>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Notifications</h3>
              <p>What lands in your inbox</p>
            </div>
          </div>
          <div className="card-body">
            <div className="toggle-row">
              <div className="text">
                <strong>Account cancelled</strong>
                <span>Tell the team when an account churns</span>
              </div>
              <Switch checked={form.notifyOnChurn} onChange={(value) => setForm({ ...form, notifyOnChurn: value })} label="Notify on churn" />
            </div>
            <div className="toggle-row">
              <div className="text">
                <strong>Payment failed</strong>
                <span>Flag accounts whose card was declined</span>
              </div>
              <Switch checked={form.notifyOnPaymentFail} onChange={(value) => setForm({ ...form, notifyOnPaymentFail: value })} label="Notify on failed payments" />
            </div>
            <div className="toggle-row">
              <div className="text">
                <strong>Weekly digest</strong>
                <span>Monday summary of revenue and churn</span>
              </div>
              <Switch checked={form.weeklyDigest} onChange={(value) => setForm({ ...form, weeklyDigest: value })} label="Weekly digest" />
            </div>
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-head">
          <div>
            <h3>Data</h3>
            <p>Everything in this workspace lives in this browser</p>
          </div>
        </div>
        <div className="card-body">
          <div className="danger-zone">
            <div>
              <strong style={{ display: "block", fontSize: 13.5 }}>Start the workspace over</strong>
              <span style={{ fontSize: 12.5, color: "var(--muted)" }}>Clears every account, invite and change, then loads the original book of business again.</span>
            </div>
            <button type="button" className="btn btn-danger" onClick={onReset} disabled={!isOwner}>Reset workspace</button>
          </div>
        </div>
      </section>
    </>
  );
}
