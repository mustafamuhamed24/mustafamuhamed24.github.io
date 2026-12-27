import { useMemo } from "react";
import { kpis, monthlySeries, planMix } from "../lib/data.js";
import { LineChart, BarsChart, MixBars } from "../components/Charts.jsx";
import { Avatar, KpiSkeletons, Skeleton, StatusBadge, money, relativeTime } from "../components/ui.jsx";

export default function Overview({ state, loading, onOpenCustomer, onGoCustomers }) {
  const customers = state.customers;
  const summary = useMemo(() => kpis(customers), [customers]);
  const series = useMemo(() => monthlySeries(customers), [customers]);
  const mix = useMemo(() => planMix(customers), [customers]);
  const mixTotal = mix.reduce((sum, row) => sum + row.mrr, 0);

  const bars = series.slice(-6).map((point) => ({
    label: point.label,
    added: point.newMrr,
    lost: point.churnedMrr
  }));

  const top = [...customers]
    .filter((customer) => customer.status !== "churned")
    .sort((a, b) => b.mrr - a.mrr)
    .slice(0, 5);

  const recent = state.events.slice(0, 6);

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Overview</h2>
          <p>How the book of business is moving this month, from {series[0].label} to {series[series.length - 1].label}.</p>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={onGoCustomers}>View all accounts</button>
        </div>
      </div>

      <div className="kpis">
        {loading ? (
          <KpiSkeletons />
        ) : (
          <>
            <div className="card kpi">
              <span className="label">Monthly recurring revenue</span>
              <span className="value">{money(summary.mrr)}</span>
              <span className="delta">
                <span className={summary.mrrDelta >= 0 ? "up" : "down"}>
                  {summary.mrrDelta >= 0 ? "▲" : "▼"} {Math.abs(summary.mrrDelta).toFixed(1)}%
                </span>
                vs last month
              </span>
            </div>
            <div className="card kpi">
              <span className="label">Active accounts</span>
              <span className="value">{summary.active}</span>
              <span className="delta">
                <span className={summary.activeDelta >= 0 ? "up" : "down"}>
                  {summary.activeDelta >= 0 ? `+${summary.activeDelta}` : summary.activeDelta}
                </span>
                since last month
              </span>
            </div>
            <div className="card kpi">
              <span className="label">Churn, last 30 days</span>
              <span className="value">{summary.churnRate.toFixed(1)}%</span>
              <span className="delta">{summary.churnedCount} accounts cancelled</span>
            </div>
            <div className="card kpi">
              <span className="label">Net revenue retention</span>
              <span className="value">{summary.nrr.toFixed(1)}%</span>
              <span className="delta">{money(summary.arpa)} average per account</span>
            </div>
          </>
        )}
      </div>

      <div className="charts">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Recurring revenue</h3>
              <p>Month end, last twelve months</p>
            </div>
            <span className="badge active">{money(summary.mrr)} today</span>
          </div>
          <div className="card-body">
            {loading ? <Skeleton height={220} /> : <LineChart data={series.map((point) => ({ key: point.key, label: point.label, value: point.mrr }))} format={(value) => `$${Math.round(value / 1000)}k`} />}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Plan mix</h3>
              <p>Share of recurring revenue</p>
            </div>
          </div>
          <div className="card-body">
            {loading ? (
              <div style={{ display: "grid", gap: 14 }}>
                <Skeleton height={12} /><Skeleton height={12} /><Skeleton height={12} /><Skeleton height={12} />
              </div>
            ) : (
              <>
                <MixBars rows={mix} total={mixTotal} />
                <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--line)", display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span style={{ color: "var(--muted)" }}>Accounts at risk</span>
                  <strong>{summary.atRisk}</strong>
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      <div className="split">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Won and lost</h3>
              <p>New revenue against cancellations, last six months</p>
            </div>
            <div className="legend">
              <span><i style={{ background: "#0f9d78" }} />Won</span>
              <span><i style={{ background: "#e7b4a3" }} />Lost</span>
            </div>
          </div>
          <div className="card-body">
            {loading ? <Skeleton height={190} /> : <BarsChart data={bars} />}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Activity</h3>
              <p>The last few things that happened</p>
            </div>
          </div>
          <div className="card-body" style={{ paddingTop: 6 }}>
            {loading ? (
              <div style={{ display: "grid", gap: 12 }}>
                <Skeleton height={14} /><Skeleton height={14} /><Skeleton height={14} /><Skeleton height={14} />
              </div>
            ) : recent.length === 0 ? (
              <p style={{ color: "var(--muted)", fontSize: 13 }}>Nothing has happened yet this week.</p>
            ) : (
              <ul className="feed">
                {recent.map((event) => (
                  <li key={event.id}>
                    <span className={`dot ${event.type}`} />
                    <div>
                      <span>{event.text}</span>
                      <time>{relativeTime(event.at)}</time>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-head">
          <div>
            <h3>Largest accounts</h3>
            <p>By recurring revenue</p>
          </div>
          <button type="button" className="btn btn-sm" onClick={onGoCustomers}>All accounts</button>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Account</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Owner</th>
                <th style={{ textAlign: "right" }}>MRR</th>
              </tr>
            </thead>
            <tbody>
              {top.map((customer) => {
                const owner = state.users.find((user) => user.id === customer.ownerId);
                return (
                  <tr key={customer.id} onClick={() => onOpenCustomer(customer)}>
                    <td data-label="Account">
                      <span className="cell-main">
                        <span>
                          <span className="company">{customer.company}</span>
                          <span className="sub" style={{ display: "block" }}>{customer.contact}</span>
                        </span>
                      </span>
                    </td>
                    <td data-label="Plan">{customer.plan}</td>
                    <td data-label="Status"><StatusBadge status={customer.status} /></td>
                    <td data-label="Owner">
                      <span className="cell-main" style={{ justifyContent: "flex-start" }}>
                        <Avatar name={owner ? owner.name : "—"} tone={2} size={26} />
                        <span className="sub">{owner ? owner.name.split(" ")[0] : "Unassigned"}</span>
                      </span>
                    </td>
                    <td data-label="MRR" className="num">{money(customer.mrr)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
