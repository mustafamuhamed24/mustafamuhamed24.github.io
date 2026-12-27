import { useEffect, useMemo, useState } from "react";
import { updateCustomer } from "../lib/store.js";
import { PLANS } from "../lib/data.js";
import {
  Avatar, Drawer, EmptyState, Health, StatusBadge, TableSkeleton, dateLabel, money
} from "../components/ui.jsx";

const PAGE_SIZE = 8;

export default function Customers({ state, loading, query, onQuery, openId, onOpen, onToast, onRefresh, readOnly }) {
  const [plan, setPlan] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState({ key: "mrr", dir: "desc" });
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  const customer = state.customers.find((row) => row.id === openId) || null;

  useEffect(() => {
    if (customer) {
      setDraft({
        status: customer.status,
        plan: customer.plan,
        ownerId: customer.ownerId,
        notes: customer.notes || ""
      });
    }
  }, [openId]);

  useEffect(() => {
    setPage(1);
  }, [query, plan, status, sort]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const rows = state.customers.filter((row) => {
      if (needle && !`${row.company} ${row.contact} ${row.email} ${row.city}`.toLowerCase().includes(needle)) return false;
      if (plan !== "all" && row.plan !== plan) return false;
      if (status !== "all" && row.status !== status) return false;
      return true;
    });
    const direction = sort.dir === "asc" ? 1 : -1;
    return rows.sort((a, b) => {
      if (sort.key === "company") return a.company.localeCompare(b.company) * direction;
      if (sort.key === "joined") return (new Date(a.joinedAt) - new Date(b.joinedAt)) * direction;
      if (sort.key === "health") return (a.health - b.health) * direction;
      return (a.mrr - b.mrr) * direction;
    });
  }, [state.customers, query, plan, status, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSort = (key) => {
    setSort((current) => ({ key, dir: current.key === key && current.dir === "desc" ? "asc" : "desc" }));
  };

  const save = async () => {
    setSaving(true);
    try {
      const patch = { ...draft };
      if (draft.plan !== customer.plan) {
        const base = PLANS[draft.plan];
        patch.mrr = base.price + Math.max(0, customer.seats - 1) * base.seat;
      }
      await updateCustomer(customer.id, patch);
      onRefresh();
      onToast(`${customer.company} updated`);
      onOpen(null);
    } catch (error) {
      onToast(error.message || "Could not save that change", "bad");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Accounts</h2>
          <p>{filtered.length} of {state.customers.length} accounts match these filters.</p>
        </div>
      </div>

      <section className="card">
        <div className="table-tools">
          <div className="search">
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M16 16l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              placeholder="Search company, contact or city"
              aria-label="Search accounts"
            />
          </div>

          <select className="select" value={plan} onChange={(event) => setPlan(event.target.value)} aria-label="Filter by plan">
            <option value="all">All plans</option>
            {Object.keys(PLANS).map((name) => <option key={name} value={name}>{name}</option>)}
          </select>

          <select className="select" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter by status">
            <option value="all">Any status</option>
            <option value="active">Active</option>
            <option value="trialing">Trial</option>
            <option value="past_due">Past due</option>
            <option value="churned">Churned</option>
          </select>

          {(query || plan !== "all" || status !== "all") ? (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { onQuery(""); setPlan("all"); setStatus("all"); }}>
              Clear
            </button>
          ) : null}

          <span className="spacer" />
          <span className="count">Sorted by {sort.key === "mrr" ? "revenue" : sort.key} ({sort.dir})</span>
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : visible.length === 0 ? (
          <EmptyState
            title="No accounts match that"
            body="Try a shorter search, or clear the filters to see the whole book of business."
            action={<button type="button" className="btn btn-sm" onClick={() => { onQuery(""); setPlan("all"); setStatus("all"); }}>Clear filters</button>}
          />
        ) : (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th><button type="button" onClick={() => toggleSort("company")}>Account</button></th>
                    <th>Plan</th>
                    <th><button type="button" onClick={() => toggleSort("health")}>Health</button></th>
                    <th>Status</th>
                    <th>Owner</th>
                    <th style={{ textAlign: "right" }}><button type="button" onClick={() => toggleSort("mrr")}>MRR</button></th>
                    <th><button type="button" onClick={() => toggleSort("joined")}>Customer since</button></th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((row) => {
                    const owner = state.users.find((user) => user.id === row.ownerId);
                    return (
                      <tr key={row.id} onClick={() => onOpen(row.id)}>
                        <td data-label="Account">
                          <span className="cell-main">
                            <span>
                              <span className="company">{row.company}</span>
                              <span className="sub" style={{ display: "block" }}>{row.contact} · {row.city}</span>
                            </span>
                          </span>
                        </td>
                        <td data-label="Plan">{row.plan} <span className="sub">· {row.seats} seats</span></td>
                        <td data-label="Health"><Health value={row.health} /></td>
                        <td data-label="Status"><StatusBadge status={row.status} /></td>
                        <td data-label="Owner">
                          <span className="cell-main" style={{ justifyContent: "flex-start" }}>
                            <Avatar name={owner ? owner.name : "—"} tone={2} size={26} />
                            <span className="sub">{owner ? owner.name.split(" ")[0] : "Unassigned"}</span>
                          </span>
                        </td>
                        <td data-label="MRR" className="num">{money(row.mrr)}</td>
                        <td data-label="Customer since">{dateLabel(row.joinedAt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="pager">
              <span>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</span>
              <div className="pages">
                <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1} aria-label="Previous page">‹</button>
                {Array.from({ length: pages }).slice(0, 6).map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-current={page === index + 1 ? "page" : undefined}
                    onClick={() => setPage(index + 1)}
                  >
                    {index + 1}
                  </button>
                ))}
                <button type="button" onClick={() => setPage((value) => Math.min(pages, value + 1))} disabled={page === pages} aria-label="Next page">›</button>
              </div>
            </div>
          </>
        )}
      </section>

      <Drawer
        open={Boolean(customer)}
        onClose={() => onOpen(null)}
        title={customer ? customer.company : ""}
        subtitle={customer ? `${customer.contact} · ${customer.email}` : ""}
        labelledBy="account-drawer"
        footer={customer ? (
          <>
            <button type="button" className="btn" onClick={() => onOpen(null)}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={save} disabled={saving || readOnly}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          </>
        ) : null}
      >
        {customer ? (
          <>
            <div className="facts">
              <div className="fact">
                <dt>Monthly revenue</dt>
                <dd>{money(customer.mrr)}</dd>
              </div>
              <div className="fact">
                <dt>Seats</dt>
                <dd>{customer.seats}</dd>
              </div>
              <div className="fact">
                <dt>Customer since</dt>
                <dd>{dateLabel(customer.joinedAt)}</dd>
              </div>
              <div className="fact">
                <dt>Health score</dt>
                <dd><Health value={customer.health} /></dd>
              </div>
              <div className="fact">
                <dt>Location</dt>
                <dd>{customer.city}, {customer.country}</dd>
              </div>
              <div className="fact">
                <dt>Status</dt>
                <dd><StatusBadge status={customer.status} /></dd>
              </div>
            </div>

            <div className="field">
              <label htmlFor="account-status">Status</label>
              <select id="account-status" value={draft?.status || "active"} onChange={(event) => setDraft({ ...draft, status: event.target.value })} disabled={readOnly}>
                <option value="active">Active</option>
                <option value="trialing">Trial</option>
                <option value="past_due">Past due</option>
                <option value="churned">Churned</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="account-plan">Plan</label>
              <select id="account-plan" value={draft?.plan || "Starter"} onChange={(event) => setDraft({ ...draft, plan: event.target.value })} disabled={readOnly}>
                {Object.entries(PLANS).map(([name, plan]) => (
                  <option key={name} value={name}>{name} — {money(plan.price)} base</option>
                ))}
              </select>
              <span className="hint">Changing the plan re-prices the account from the plan table.</span>
            </div>

            <div className="field">
              <label htmlFor="account-owner">Account owner</label>
              <select id="account-owner" value={draft?.ownerId || ""} onChange={(event) => setDraft({ ...draft, ownerId: event.target.value })} disabled={readOnly}>
                {state.users.map((user) => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="account-notes">Internal note</label>
              <textarea
                id="account-notes"
                rows={3}
                value={draft?.notes || ""}
                onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
                placeholder="Renewal in March, wants the analytics add-on…"
                disabled={readOnly}
              />
            </div>

            {readOnly ? <p className="auth-note">Only owners can change an account.</p> : null}
          </>
        ) : null}
      </Drawer>
    </>
  );
}
