/**
 * The workspace store.
 *
 * Accounts, customers, invites and the session live in localStorage behind a
 * small async API so every screen goes through the same loading, empty and
 * error paths a network call would produce. Swapping this file for fetch()
 * calls against a real backend is the only change a server would need.
 */

import { buildSeed } from "./data.js";

const STATE_KEY = "meridian.workspace.v1";
const SESSION_KEY = "meridian.session.v1";
const DEFAULT_PASSWORD = "meridian2026";
const SESSION_DAYS = 14;

let state = null;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = (value) => JSON.parse(JSON.stringify(value));

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password, salt) {
  return `${salt}:${await sha256(`${salt}:${password}`)}`;
}

function save(next) {
  state = next;
  localStorage.setItem(STATE_KEY, JSON.stringify(next));
}

export function getState() {
  return state;
}

export async function init() {
  await wait(420);
  const raw = localStorage.getItem(STATE_KEY);
  if (raw) {
    state = JSON.parse(raw);
    if (!state || !Array.isArray(state.customers) || !Array.isArray(state.users)) {
      throw new Error("The workspace data is unreadable.");
    }
    return state;
  }

  const seed = buildSeed();
  for (const user of seed.users) {
    const salt = Math.random().toString(36).slice(2, 10);
    user.salt = salt;
    user.passwordHash = await hashPassword(DEFAULT_PASSWORD, salt);
  }
  save(seed);
  return state;
}

export function reset() {
  localStorage.removeItem(STATE_KEY);
  localStorage.removeItem(SESSION_KEY);
  state = null;
}

/* -------------------------------- session ------------------------------- */

export function session() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || new Date(parsed.expiresAt) < new Date()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function currentUser() {
  const active = session();
  if (!active || !state) return null;
  return state.users.find((user) => user.id === active.userId) || null;
}

export async function signIn(email, password) {
  await wait(500);
  if (!state) throw new Error("The workspace is still loading.");
  const user = state.users.find((candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase());
  if (!user) throw new Error("No account uses that email address.");
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) throw new Error("That password does not match this account.");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, token: Math.random().toString(36).slice(2), expiresAt }));
  user.lastActive = new Date().toISOString();
  save(state);
  return user;
}

export async function signUp({ name, email, password }) {
  await wait(600);
  if (!state) throw new Error("The workspace is still loading.");
  if (state.users.some((user) => user.email.toLowerCase() === email.trim().toLowerCase())) {
    throw new Error("An account already uses that email address.");
  }
  const salt = Math.random().toString(36).slice(2, 10);
  const user = {
    id: `usr_${Date.now().toString(36)}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role: "member",
    title: "Team member",
    status: "active",
    joinedAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
    salt,
    passwordHash: await hashPassword(password, salt)
  };
  state.users.push(user);
  state.events.unshift({
    id: `evt_${Date.now().toString(36)}`,
    type: "team",
    at: new Date().toISOString(),
    text: `${user.name} joined the workspace`
  });
  save(state);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, token: Math.random().toString(36).slice(2), expiresAt }));
  return user;
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY);
}

export function defaultCredentials() {
  return { email: "yara@meridian.app", password: DEFAULT_PASSWORD };
}

/* ------------------------------ mutations ------------------------------- */

function logEvent(type, text) {
  state.events.unshift({ id: `evt_${Date.now().toString(36)}`, type, at: new Date().toISOString(), text });
  state.events = state.events.slice(0, 40);
}

export async function updateCustomer(id, patch) {
  await wait(380);
  const customer = state.customers.find((row) => row.id === id);
  if (!customer) throw new Error("That account no longer exists.");
  const before = { ...customer };
  Object.assign(customer, patch);
  if (patch.status === "churned" && !customer.churnedAt) customer.churnedAt = new Date().toISOString();
  if (patch.status && patch.status !== "churned") customer.churnedAt = null;
  if (patch.plan) customer.mrr = patch.mrr || customer.mrr;
  if (before.status !== customer.status) {
    logEvent(
      customer.status === "churned" ? "churn" : "account",
      `${customer.company} moved to ${customer.status.replace("_", " ")}`
    );
  }
  save(state);
  return customer;
}

export async function inviteMember(email, role) {
  await wait(520);
  const clean = email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(clean)) throw new Error("Enter a valid email address.");
  if (state.users.some((user) => user.email.toLowerCase() === clean)) throw new Error("That person is already in the workspace.");
  if (state.invites.some((row) => row.email === clean)) throw new Error("An invite is already waiting for that address.");
  const invite = { id: `inv_${Date.now().toString(36)}`, email: clean, role, sentAt: new Date().toISOString(), invitedBy: currentUser()?.id || "usr_1" };
  state.invites.unshift(invite);
  logEvent("team", `Invite sent to ${clean}`);
  save(state);
  return invite;
}

export async function revokeInvite(id) {
  await wait(300);
  state.invites = state.invites.filter((invite) => invite.id !== id);
  save(state);
}

export async function setMemberRole(id, role) {
  await wait(350);
  const user = state.users.find((row) => row.id === id);
  if (!user) throw new Error("That person is no longer in the workspace.");
  const owners = state.users.filter((row) => row.role === "owner").length;
  if (user.role === "owner" && role !== "owner" && owners === 1) {
    throw new Error("The workspace needs at least one owner.");
  }
  user.role = role;
  logEvent("team", `${user.name} is now ${role === "owner" ? "an owner" : "a member"}`);
  save(state);
  return user;
}

export async function removeMember(id) {
  await wait(350);
  const user = state.users.find((row) => row.id === id);
  if (!user) throw new Error("That person is no longer in the workspace.");
  if (user.role === "owner" && state.users.filter((row) => row.role === "owner").length === 1) {
    throw new Error("The workspace needs at least one owner.");
  }
  state.users = state.users.filter((row) => row.id !== id);
  state.customers.forEach((customer) => {
    if (customer.ownerId === id) customer.ownerId = state.users[0]?.id || null;
  });
  logEvent("team", `${user.name} was removed from the workspace`);
  save(state);
}

export async function updateWorkspace(patch) {
  await wait(420);
  Object.assign(state.workspace, patch);
  save(state);
  return state.workspace;
}

export function exportCsv() {
  const rows = [
    ["Company", "Contact", "Email", "Plan", "Seats", "MRR", "Status", "Country", "Joined"],
    ...state.customers.map((customer) => [
      customer.company,
      customer.contact,
      customer.email,
      customer.plan,
      customer.seats,
      customer.mrr,
      customer.status,
      customer.country,
      customer.joinedAt.slice(0, 10)
    ])
  ];
  return rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
}

export { clone };
