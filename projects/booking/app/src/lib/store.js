/**
 * تخزين الحجوزات في المتصفح خلف واجهة غير متزامنة، عشان كل الشاشات تعدّي على
 * حالات التحميل والخطأ زي أي اتصال بسيرفر.
 */

import { seedBookings } from "./data.js";

const BOOKINGS_KEY = "haraka.bookings.v1";
const SESSION_KEY = "haraka.session.v1";
const ADMIN = { email: "reception@haraka.clinic", password: "haraka2026", name: "استقبال حركة" };

let bookings = null;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function save(next) {
  bookings = next;
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
}

export async function init() {
  await wait(380);
  const raw = localStorage.getItem(BOOKINGS_KEY);
  if (raw) {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("تعذّر قراءة الحجوزات المحفوظة.");
    bookings = parsed;
    return bookings;
  }
  const seed = seedBookings();
  save(seed);
  return bookings;
}

export function getBookings() {
  return bookings || [];
}

export function reset() {
  localStorage.removeItem(BOOKINGS_KEY);
  localStorage.removeItem(SESSION_KEY);
  bookings = null;
}

export function adminSession() {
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

export function adminCredentials() {
  return { email: ADMIN.email, password: ADMIN.password };
}

export async function signIn(email, password) {
  await wait(520);
  if (email.trim().toLowerCase() !== ADMIN.email || password !== ADMIN.password) {
    throw new Error("البريد أو كلمة المرور غير صحيحة.");
  }
  const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();
  localStorage.setItem(SESSION_KEY, JSON.stringify({ email: ADMIN.email, name: ADMIN.name, expiresAt }));
  return { email: ADMIN.email, name: ADMIN.name };
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY);
}

export async function createBooking(draft) {
  await wait(650);
  if (!bookings) throw new Error("لم يتم تحميل المواعيد بعد.");
  const taken = bookings.some((booking) =>
    booking.day === draft.day && booking.time === draft.time &&
    booking.staffId === draft.staffId && booking.status !== "cancelled"
  );
  if (taken) {
    const error = new Error("الوقت ده اتحجز في نفس اللحظة. اختار وقت تاني.");
    error.code = "slot_taken";
    throw error;
  }
  const code = `HR-${Math.floor(1000 + Math.random() * 9000)}`;
  const booking = {
    id: `bk_${Date.now().toString(36)}`,
    code,
    ...draft,
    status: "confirmed",
    createdAt: new Date().toISOString()
  };
  save([booking, ...bookings]);
  return booking;
}

export async function updateStatus(id, status) {
  await wait(360);
  const next = bookings.map((booking) => (booking.id === id ? { ...booking, status } : booking));
  save(next);
  return next.find((booking) => booking.id === id);
}

export async function cancelBooking(id) {
  return updateStatus(id, "cancelled");
}

export async function findByCode(code) {
  await wait(420);
  const clean = code.trim().toUpperCase();
  return bookings.find((booking) => booking.code.toUpperCase() === clean) || null;
}
