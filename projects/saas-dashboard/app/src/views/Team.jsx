import { useState } from "react";
import { inviteMember, removeMember, revokeInvite, setMemberRole } from "../lib/store.js";
import { Avatar, EmptyState, dateLabel, relativeTime } from "../components/ui.jsx";

export default function Team({ state, user, onToast, onRefresh }) {
  const isOwner = user.role === "owner";
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const sendInvite = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await inviteMember(email, role);
      setEmail("");
      onRefresh();
      onToast(`Invite sent to ${email.trim()}`);
    } catch (inviteError) {
      setError(inviteError.message);
    } finally {
      setBusy(false);
    }
  };

  const changeRole = async (member, nextRole) => {
    try {
      await setMemberRole(member.id, nextRole);
      onRefresh();
      onToast(`${member.name} is now ${nextRole === "owner" ? "an owner" : "a member"}`);
    } catch (roleError) {
      onToast(roleError.message, "bad");
    }
  };

  const remove = async (member) => {
    try {
      await removeMember(member.id);
      onRefresh();
      onToast(`${member.name} was removed from the workspace`);
    } catch (removeError) {
      onToast(removeError.message, "bad");
    }
  };

  const dropInvite = async (invite) => {
    await revokeInvite(invite.id);
    onRefresh();
    onToast(`Invite to ${invite.email} withdrawn`);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Team</h2>
          <p>{state.users.length} people in the workspace, {state.invites.length} invite{state.invites.length === 1 ? "" : "s"} waiting.</p>
        </div>
      </div>

      <div className="split">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Members</h3>
              <p>Everyone who can open this workspace</p>
            </div>
          </div>
          {state.users.map((member) => (
            <div className="member-row" key={member.id}>
              <Avatar name={member.name} tone={(member.id.charCodeAt(4) % 5) + 1} />
              <div className="who">
                <strong>{member.name}{member.id === user.id ? " (you)" : ""}</strong>
                <span>{member.email} · {member.title}</span>
              </div>
              <div className="grow">
                {member.role === "owner" ? <span className="badge owner">Owner</span> : null}
                <select
                  className="select"
                  value={member.role}
                  onChange={(event) => changeRole(member, event.target.value)}
                  aria-label={`Role for ${member.name}`}
                  disabled={!isOwner || member.id === user.id}
                >
                  <option value="owner">Owner</option>
                  <option value="member">Member</option>
                </select>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => remove(member)}
                  disabled={!isOwner || member.id === user.id}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Invite someone</h3>
              <p>{isOwner ? "They get an email and join as a member" : "Only owners can invite people"}</p>
            </div>
          </div>
          <div className="card-body">
            {isOwner ? (
              <form onSubmit={sendInvite}>
                <div className="field">
                  <label htmlFor="invite-email">Work email</label>
                  <input id="invite-email" type="email" value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} placeholder="name@company.com" />
                  {error ? <span className="error">{error}</span> : null}
                </div>
                <div className="field">
                  <label htmlFor="invite-role">Access</label>
                  <select id="invite-role" value={role} onChange={(event) => setRole(event.target.value)}>
                    <option value="member">Member — sees accounts, cannot change them</option>
                    <option value="owner">Owner — full access</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {busy ? "Sending…" : "Send invite"}
                </button>
              </form>
            ) : (
              <p className="auth-note">Ask an owner if you need another seat.</p>
            )}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-head">
          <div>
            <h3>Pending invites</h3>
            <p>Sent but not accepted yet</p>
          </div>
        </div>
        {state.invites.length === 0 ? (
          <EmptyState title="No invites waiting" body="When you invite someone, the invite shows here until they sign in." />
        ) : (
          state.invites.map((invite) => (
            <div className="member-row" key={invite.id}>
              <Avatar name={invite.email} tone={3} />
              <div className="who">
                <strong>{invite.email}</strong>
                <span>Invited {relativeTime(invite.sentAt)} · {invite.role}</span>
              </div>
              <div className="grow">
                <span className="badge">Pending</span>
                <button type="button" className="btn btn-sm" onClick={() => dropInvite(invite)} disabled={!isOwner}>
                  Withdraw
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      <p className="auth-note">
        Seats used: {state.users.length} of 10. Workspace created {dateLabel(state.workspace.createdAt)}.
      </p>
    </>
  );
}
