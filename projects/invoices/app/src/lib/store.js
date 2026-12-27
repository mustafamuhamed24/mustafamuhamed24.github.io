import { OWNER, SHOP, seedInvoices, seedItems, dayKey } from "./data.js";

const DB_KEY = "daftar.workspace.v1";
const SESSION_KEY = "daftar.session.v1";
const SESSION_DAYS = 14;

const wait = (ms = 260) => new Promise((resolve) => setTimeout(resolve, ms));

const read = () => {
  const raw = window.localStorage.getItem(DB_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
};

const write = (db) => {
  window.localStorage.setItem(DB_KEY, JSON.stringify(db));
};

const build = () => {
  const items = seedItems.map((item, index) => ({
    ...item,
    id: `it-${String(index + 1).padStart(2, "0")}`,
    createdAt: new Date().toISOString()
  }));
  const invoices = seedInvoices(items);
  return {
    shop: SHOP,
    items,
    invoices,
    nextNumber: invoices.reduce((max, invoice) => Math.max(max, invoice.number), 1040) + 1
  };
};

const open = () => {
  const stored = read();
  if (stored && Array.isArray(stored.items) && Array.isArray(stored.invoices)) return stored;
  const fresh = build();
  write(fresh);
  return fresh;
};

export function currentSession() {
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw);
    if (!session || new Date(session.expiresAt).getTime() < Date.now()) {
      window.localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch (error) {
    return null;
  }
}

export async function signIn(email, password) {
  await wait(420);
  const clean = String(email || "").trim().toLowerCase();
  if (clean !== OWNER.email || password !== OWNER.password) {
    throw new Error("البريد أو كلمة المرور غير صحيحة");
  }
  const session = {
    email: OWNER.email,
    name: SHOP.owner,
    expiresAt: new Date(Date.now() + SESSION_DAYS * 86400000).toISOString()
  };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function signOut() {
  window.localStorage.removeItem(SESSION_KEY);
}

export async function loadWorkspace() {
  await wait(520);
  if (!window.localStorage) throw new Error("المتصفح مش مسامح بالحفظ");
  return open();
}

export async function createInvoice({ items, discount, payment, customer, cashier }) {
  await wait(360);
  if (!items.length) throw new Error("الفاتورة فاضية");
  const db = open();
  const lines = items.map((line) => {
    const item = db.items.find((entry) => entry.id === line.id);
    if (!item) throw new Error("الصنف مش موجود في المخزن");
    return {
      id: item.id,
      name: item.name,
      barcode: item.barcode,
      price: item.price,
      cost: item.cost,
      unit: item.unit,
      qty: line.qty
    };
  });
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const off = Math.min(Number(discount) || 0, subtotal);
  const invoice = {
    id: `inv-${db.nextNumber}`,
    number: db.nextNumber,
    at: new Date().toISOString(),
    items: lines,
    subtotal,
    discount: off,
    total: subtotal - off,
    payment,
    cashier: cashier || SHOP.owner,
    customer: String(customer || "").trim()
  };

  db.items = db.items.map((item) => {
    const line = lines.find((entry) => entry.id === item.id);
    if (!line) return item;
    return { ...item, stock: Math.max(0, item.stock - line.qty) };
  });
  db.invoices = [invoice, ...db.invoices];
  db.nextNumber += 1;
  write(db);
  return invoice;
}

export async function saveItem(payload) {
  await wait(300);
  const db = open();
  const clean = {
    name: String(payload.name || "").trim(),
    barcode: String(payload.barcode || "").trim(),
    category: payload.category,
    price: Number(payload.price) || 0,
    cost: Number(payload.cost) || 0,
    stock: Number(payload.stock) || 0,
    unit: payload.unit
  };
  if (!clean.name) throw new Error("اسم الصنف مطلوب");
  if (clean.price <= 0) throw new Error("سعر البيع لازم يكون أكبر من صفر");

  if (payload.id) {
    db.items = db.items.map((item) => (item.id === payload.id ? { ...item, ...clean } : item));
  } else {
    const id = `it-${Date.now().toString(36)}`;
    db.items = [{ ...clean, id, createdAt: new Date().toISOString() }, ...db.items];
  }
  write(db);
  return db.items;
}

export async function restockItem(id, quantity) {
  await wait(260);
  const db = open();
  const amount = Number(quantity) || 0;
  if (amount <= 0) throw new Error("ادخل كمية أكبر من صفر");
  db.items = db.items.map((item) => (item.id === id ? { ...item, stock: item.stock + amount } : item));
  write(db);
  return db.items;
}

export async function removeItem(id) {
  await wait(240);
  const db = open();
  db.items = db.items.filter((item) => item.id !== id);
  write(db);
  return db.items;
}

export async function resetWorkspace() {
  await wait(320);
  const fresh = build();
  write(fresh);
  return fresh;
}

export function invoicesForDay(invoices, key) {
  return invoices.filter((invoice) => dayKey(new Date(invoice.at)) === key);
}

export function summarise(invoices) {
  const total = invoices.reduce((sum, invoice) => sum + invoice.total, 0);
  const profit = invoices.reduce(
    (sum, invoice) =>
      sum + invoice.items.reduce((lineSum, line) => lineSum + (line.price - line.cost) * line.qty, 0) - invoice.discount,
    0
  );
  const units = invoices.reduce(
    (sum, invoice) => sum + invoice.items.reduce((lineSum, line) => lineSum + line.qty, 0),
    0
  );
  return {
    count: invoices.length,
    total,
    profit,
    units,
    average: invoices.length ? total / invoices.length : 0
  };
}

export function topItems(invoices, limit = 5) {
  const map = new Map();
  invoices.forEach((invoice) => {
    invoice.items.forEach((line) => {
      const entry = map.get(line.id) || { id: line.id, name: line.name, qty: 0, revenue: 0 };
      entry.qty += line.qty;
      entry.revenue += line.price * line.qty;
      map.set(line.id, entry);
    });
  });
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, limit);
}

export function paymentMix(invoices) {
  const mix = { cash: 0, card: 0, wallet: 0 };
  invoices.forEach((invoice) => {
    mix[invoice.payment] = (mix[invoice.payment] || 0) + invoice.total;
  });
  return mix;
}
