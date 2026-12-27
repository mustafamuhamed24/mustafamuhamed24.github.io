/**
 * Nile Market API — a Cloudflare Worker for the full-stack storefront demo.
 *
 *   GET  /api/products        the catalogue
 *   GET  /api/products/:id    one product
 *   POST /api/auth/signup     create an account, returns a session token
 *   POST /api/auth/login      sign in, returns a session token
 *   GET  /api/auth/me         the signed-in user
 *   POST /api/auth/logout     drop the session
 *   GET  /api/orders          the signed-in user's orders
 *   POST /api/orders          place an order (signed in only)
 *   GET  /api/health          liveness check
 *
 * Passwords are stored as PBKDF2-SHA256 hashes with a per-user salt. Sessions
 * are random 32-byte tokens kept in D1, sent by the client as
 * `Authorization: Bearer <token>`. Prices, stock and totals are always worked
 * out here from the catalogue — never taken from the request body.
 */
import { products, categories, FREE_SHIPPING_FROM, SHIPPING_FEE } from "./products.js";

const ALLOWED_ORIGIN = "https://mustafamuhamed24.github.io";
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{2,5})?$/;
const MAX_LINES = 20;
const MAX_QTY = 99;
const ITERATIONS = 100000;
const SESSION_DAYS = 30;
const DEMO_ACCOUNT = { email: "demo@nilemarket.test", password: "demo1234", name: "Demo Shopper" };

const encoder = new TextEncoder();

/* ------------------------------- helpers ------------------------------- */

function originAllowed(origin) {
  if (!origin) return false;
  return origin === ALLOWED_ORIGIN || LOCAL_ORIGIN.test(origin);
}

function corsHeaders(origin) {
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin"
  };
  if (originAllowed(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(data, { status = 200, origin = "" } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders(origin)
    }
  });
}

function fail(status, code, message, origin, extra = {}) {
  return json({ error: code, message, ...extra }, { status, origin });
}

function toB64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromB64(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function pbkdf2(password, salt, iterations) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    256
  );
  return new Uint8Array(bits);
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, ITERATIONS);
  return `pbkdf2$${ITERATIONS}$${toB64(salt)}$${toB64(hash)}`;
}

function sameBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function verifyPassword(password, stored) {
  if (typeof stored !== "string") return false;
  const [scheme, iterations, salt, hash] = stored.split("$");
  if (scheme !== "pbkdf2" || !salt || !hash) return false;
  const candidate = await pbkdf2(password, fromB64(salt), Number(iterations) || ITERATIONS);
  return sameBytes(candidate, fromB64(hash));
}

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
const digits = (value) => value.replace(/[^\d]/g, "").length;

function orderNumber() {
  const part = () => String(Math.floor(1000 + Math.random() * 9000));
  return `NM-${part()}-${part()}`;
}

function publicUser(row) {
  return { id: row.id, email: row.email, name: row.name, createdAt: row.created_at };
}

/* --------------------------------- auth -------------------------------- */

async function createSession(env, userId) {
  const token = randomToken();
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await env.DB.prepare(
    "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)"
  )
    .bind(token, userId, now.toISOString(), expires.toISOString())
    .run();

  return { token, expiresAt: expires.toISOString() };
}

async function currentSession(request, env) {
  const header = request.headers.get("Authorization") || "";
  const match = header.match(/^Bearer\s+([A-Za-z0-9]+)$/);
  if (!match) return null;

  const row = await env.DB.prepare(
    "SELECT s.token, s.expires_at, u.id, u.email, u.name, u.created_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?"
  )
    .bind(match[1])
    .first();

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(row.token).run();
    return null;
  }

  return { token: row.token, user: publicUser(row) };
}

async function ensureDemoUser(env) {
  const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?")
    .bind(DEMO_ACCOUNT.email)
    .first();
  if (existing) return;

  await env.DB.prepare("INSERT OR IGNORE INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(
      crypto.randomUUID(),
      DEMO_ACCOUNT.email,
      DEMO_ACCOUNT.name,
      await hashPassword(DEMO_ACCOUNT.password),
      new Date().toISOString()
    )
    .run();
}

async function handleSignup(request, env, origin) {
  let body;
  try {
    body = await request.json();
  } catch {
    return fail(400, "bad_json", "The request body must be JSON.", origin);
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const fields = {};

  if (name.length < 2) fields.name = "Please enter your name.";
  if (!isEmail(email)) fields.email = "Please enter a valid email address.";
  if (password.length < 8) fields.password = "Use at least 8 characters.";

  if (Object.keys(fields).length > 0) {
    return fail(422, "validation_failed", "Some details need fixing.", origin, { fields });
  }

  const taken = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (taken) {
    return fail(409, "email_taken", "That email already has an account.", origin, {
      fields: { email: "That email already has an account. Sign in instead." }
    });
  }

  const user = {
    id: crypto.randomUUID(),
    email,
    name,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString()
  };

  await env.DB.prepare("INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(user.id, user.email, user.name, user.passwordHash, user.createdAt)
    .run();

  const session = await createSession(env, user.id);
  return json(
    { user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt }, ...session },
    { status: 201, origin }
  );
}

async function handleLogin(request, env, origin) {
  let body;
  try {
    body = await request.json();
  } catch {
    return fail(400, "bad_json", "The request body must be JSON.", origin);
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!isEmail(email) || password.length === 0) {
    return fail(422, "validation_failed", "Enter your email and password.", origin, {
      fields: {
        email: isEmail(email) ? undefined : "Please enter a valid email address.",
        password: password.length === 0 ? "Please enter your password." : undefined
      }
    });
  }

  if (email === DEMO_ACCOUNT.email) await ensureDemoUser(env);

  const row = await env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
  const ok = row ? await verifyPassword(password, row.password_hash) : false;

  if (!row || !ok) {
    return fail(401, "invalid_credentials", "That email and password do not match.", origin, {
      fields: { password: "That email and password do not match." }
    });
  }

  const session = await createSession(env, row.id);
  return json({ user: publicUser(row), ...session }, { origin });
}

/* -------------------------------- orders ------------------------------- */

function validateOrder(body) {
  const fields = {};
  const customer = body && typeof body.customer === "object" && body.customer ? body.customer : {};
  const text = (value) => (typeof value === "string" ? value.trim() : "");

  const name = text(customer.name);
  const email = text(customer.email);
  const phone = text(customer.phone);
  const address = text(customer.address);
  const city = text(customer.city);
  const governorate = text(customer.governorate) || "Alexandria";
  const notes = text(customer.notes).slice(0, 300);

  if (name.length < 2) fields.name = "Please enter your full name.";
  if (!isEmail(email)) fields.email = "Please enter a valid email address.";
  if (digits(phone) < 9) fields.phone = "Please enter a phone number.";
  if (address.length < 6) fields.address = "Please enter the street and building number.";
  if (city.length < 2) fields.city = "Please enter your city or district.";

  const payment = body && body.payment === "card" ? "card" : "cod";
  const rawItems = body && Array.isArray(body.items) ? body.items : [];

  if (rawItems.length === 0) fields.items = "The cart is empty.";
  if (rawItems.length > MAX_LINES) fields.items = `An order can hold at most ${MAX_LINES} different products.`;

  const lines = [];
  for (const raw of rawItems) {
    const id = raw && typeof raw.id === "string" ? raw.id : "";
    const qty = raw && Number.isFinite(raw.qty) ? Math.round(raw.qty) : 0;
    const product = products.find((item) => item.id === id);

    if (!product) {
      fields.items = "One of the products is no longer available.";
      continue;
    }
    if (qty < 1 || qty > MAX_QTY) {
      fields[`qty_${id}`] = `Quantity for ${product.name} must be between 1 and ${MAX_QTY}.`;
      continue;
    }
    if (qty > product.stock) {
      fields[`qty_${id}`] = `Only ${product.stock} of ${product.name} left in stock.`;
      continue;
    }
    lines.push({ product, qty });
  }

  return {
    ok: Object.keys(fields).length === 0,
    fields,
    payment,
    customer: { name, email, phone, address, city, governorate, notes },
    lines
  };
}

const ORDER_STATUSES = ["received", "packing", "shipped", "delivered"];

async function resolveCoupon(env, code) {
  if (typeof code !== "string" || code.trim() === "") return null;
  const row = await env.DB.prepare("SELECT code, percent FROM coupons WHERE UPPER(code) = ? AND active = 1")
    .bind(code.trim().toUpperCase())
    .first();
  return row || null;
}

function rowToOrder(row) {
  return {
    id: row.id,
    number: row.number,
    status: row.status,
    createdAt: row.created_at,
    payment: row.payment,
    subtotal: row.subtotal,
    discount: row.discount || 0,
    coupon: row.coupon || null,
    shipping: row.shipping,
    total: row.total,
    itemCount: row.item_count,
    items: JSON.parse(row.items_json),
    customer: JSON.parse(row.customer_json),
    currency: "EGP"
  };
}

async function handleCreateOrder(request, env, origin, user) {
  let body;
  try {
    body = await request.json();
  } catch {
    return fail(400, "bad_json", "The request body must be JSON.", origin);
  }

  const checked = validateOrder(body);
  if (!checked.ok) {
    return fail(422, "validation_failed", "Some details need fixing.", origin, { fields: checked.fields });
  }

  const items = checked.lines.map(({ product, qty }) => ({
    id: product.id,
    name: product.name,
    price: product.price,
    qty,
    lineTotal: product.price * qty
  }));

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const coupon = await resolveCoupon(env, body && body.coupon);
  const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const total = Math.max(0, subtotal - discount) + shipping;
  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);
  const createdAt = new Date().toISOString();

  const order = {
    id: crypto.randomUUID(),
    number: orderNumber(),
    status: "received",
    createdAt,
    currency: "EGP",
    items,
    itemCount,
    subtotal,
    discount,
    coupon: coupon ? coupon.code : null,
    shipping,
    total,
    payment: checked.payment,
    customer: {
      name: checked.customer.name,
      email: checked.customer.email,
      phone: checked.customer.phone,
      address: checked.customer.address,
      city: checked.customer.city,
      governorate: checked.customer.governorate,
      notes: checked.customer.notes
    },
    deliveryEstimate: "3–5 working days",
    demo: true
  };

  await env.DB.prepare(
    `INSERT INTO orders (id, number, user_id, created_at, status, payment, subtotal, discount, coupon, shipping, total, item_count, items_json, customer_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      order.id,
      order.number,
      user.id,
      order.createdAt,
      order.status,
      order.payment,
      order.subtotal,
      order.discount,
      order.coupon,
      order.shipping,
      order.total,
      order.itemCount,
      JSON.stringify(order.items),
      JSON.stringify(order.customer)
    )
    .run();

  return json({ order }, { status: 201, origin });
}

async function handleListOrders(env, origin, user) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 50"
  )
    .bind(user.id)
    .all();

  const orders = (results || []).map(rowToOrder);

  return json({ count: orders.length, orders }, { origin });
}

/* ------------------------------- reviews ------------------------------- */

async function handleListReviews(env, origin, productId) {
  const { results } = await env.DB.prepare(
    "SELECT id, name, rating, body, created_at FROM reviews WHERE product_id = ? ORDER BY created_at DESC LIMIT 30"
  )
    .bind(productId)
    .all();

  const rows = results || [];
  const average = rows.length
    ? Math.round((rows.reduce((sum, row) => sum + row.rating, 0) / rows.length) * 10) / 10
    : 0;

  return json(
    {
      count: rows.length,
      average,
      reviews: rows.map((row) => ({
        id: row.id,
        name: row.name,
        rating: row.rating,
        body: row.body,
        createdAt: row.created_at
      }))
    },
    { origin }
  );
}

async function handleCreateReview(request, env, origin, user, productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return fail(404, "not_found", "No product with that id.", origin);

  let body;
  try {
    body = await request.json();
  } catch {
    return fail(400, "bad_json", "The request body must be JSON.", origin);
  }

  const rating = Number(body.rating);
  const text = typeof body.body === "string" ? body.body.trim() : "";
  const fields = {};

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) fields.rating = "Choose a rating from 1 to 5.";
  if (text.length < 4) fields.body = "Write a few words about the product.";
  if (text.length > 600) fields.body = "Keep the review under 600 characters.";

  if (Object.keys(fields).length > 0) {
    return fail(422, "validation_failed", "Some details need fixing.", origin, { fields });
  }

  const review = {
    id: crypto.randomUUID(),
    name: user.name,
    rating,
    body: text,
    createdAt: new Date().toISOString()
  };

  await env.DB.prepare(
    "INSERT INTO reviews (id, product_id, user_id, name, rating, body, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  )
    .bind(review.id, productId, user.id, review.name, review.rating, review.body, review.createdAt)
    .run();

  return json({ review }, { status: 201, origin });
}

/* ------------------------------- coupons ------------------------------- */

async function handleValidateCoupon(request, env, origin) {
  let body;
  try {
    body = await request.json();
  } catch {
    return fail(400, "bad_json", "The request body must be JSON.", origin);
  }

  const code = typeof body.code === "string" ? body.code.trim() : "";
  if (code === "") {
    return json({ valid: false, message: "Enter a code." }, { origin });
  }

  const row = await resolveCoupon(env, code);
  if (!row) {
    return json({ valid: false, message: "That code is not valid." }, { origin });
  }

  return json({ valid: true, code: row.code, percent: row.percent }, { origin });
}

/* ------------------------------ order detail --------------------------- */

async function handleGetOrder(env, origin, user, id) {
  const row = await env.DB.prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?").bind(id, user.id).first();
  if (!row) return fail(404, "not_found", "No order with that id.", origin);
  return json({ order: rowToOrder(row) }, { origin });
}

async function handleUpdateStatus(request, env, origin, user, id) {
  let body;
  try {
    body = await request.json();
  } catch {
    return fail(400, "bad_json", "The request body must be JSON.", origin);
  }

  const row = await env.DB.prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?").bind(id, user.id).first();
  if (!row) return fail(404, "not_found", "No order with that id.", origin);

  const status = typeof body.status === "string" ? body.status : "";
  const current = ORDER_STATUSES.indexOf(row.status);
  const next = ORDER_STATUSES.indexOf(status);

  if (next === -1) {
    return fail(422, "validation_failed", "Unknown order status.", origin, { fields: { status: "Unknown status." } });
  }
  if (next !== current + 1) {
    return fail(409, "bad_transition", "An order moves one step at a time.", origin);
  }

  await env.DB.prepare("UPDATE orders SET status = ? WHERE id = ?").bind(status, row.id).run();
  return json({ order: rowToOrder({ ...row, status }) }, { origin });
}

/* -------------------------------- router ------------------------------- */

export default {
  async fetch(request, env = {}) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const method = request.method;

    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (path === "/api/health") {
      let database = "unknown";
      try {
        if (!env.DB) throw new Error("no binding");
        await env.DB.prepare("SELECT 1").first();
        database = "ok";
      } catch {
        database = "unavailable";
      }
      return json({ ok: true, service: "nile-market-api", products: products.length, database }, { origin });
    }

    if (method === "GET" && path === "/api/products") {
      return json(
        {
          count: products.length,
          categories,
          shipping: { freeFrom: FREE_SHIPPING_FROM, fee: SHIPPING_FEE, currency: "EGP" },
          products
        },
        { origin }
      );
    }

    const productMatch = path.match(/^\/api\/products\/([A-Za-z0-9_-]+)$/);
    if (method === "GET" && productMatch) {
      const product = products.find((item) => item.id === productMatch[1]);
      if (!product) return fail(404, "not_found", "No product with that id.", origin);
      return json({ product }, { origin });
    }

    // Everything past here needs the database.
    if (!env.DB) {
      return fail(503, "database_not_configured", "The demo database is not bound to this worker.", origin);
    }

    try {
      if (path === "/api/auth/signup" && method === "POST") return await handleSignup(request, env, origin);
      if (path === "/api/auth/login" && method === "POST") return await handleLogin(request, env, origin);

      if (path === "/api/auth/me" && method === "GET") {
        const session = await currentSession(request, env);
        if (!session) return fail(401, "not_signed_in", "Sign in to continue.", origin);
        return json({ user: session.user }, { origin });
      }

      if (path === "/api/auth/logout" && method === "POST") {
        const session = await currentSession(request, env);
        if (session) {
          await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(session.token).run();
        }
        return json({ ok: true }, { origin });
      }

      const reviewMatch = path.match(/^\/api\/products\/([A-Za-z0-9_-]+)\/reviews$/);
      if (reviewMatch) {
        if (method === "GET") return await handleListReviews(env, origin, reviewMatch[1]);
        if (method === "POST") {
          const session = await currentSession(request, env);
          if (!session) return fail(401, "not_signed_in", "Sign in to write a review.", origin);
          return await handleCreateReview(request, env, origin, session.user, reviewMatch[1]);
        }
      }

      if (path === "/api/coupons/validate" && method === "POST") {
        return await handleValidateCoupon(request, env, origin);
      }

      const statusMatch = path.match(/^\/api\/orders\/([A-Za-z0-9-]+)\/status$/);
      if (statusMatch && method === "POST") {
        const session = await currentSession(request, env);
        if (!session) return fail(401, "not_signed_in", "Sign in first.", origin);
        return await handleUpdateStatus(request, env, origin, session.user, statusMatch[1]);
      }

      const orderMatch = path.match(/^\/api\/orders\/([A-Za-z0-9-]+)$/);
      if (orderMatch && method === "GET") {
        const session = await currentSession(request, env);
        if (!session) return fail(401, "not_signed_in", "Sign in first.", origin);
        return await handleGetOrder(env, origin, session.user, orderMatch[1]);
      }

      if (path === "/api/orders" && method === "GET") {
        const session = await currentSession(request, env);
        if (!session) return fail(401, "not_signed_in", "Sign in to see your orders.", origin);
        return await handleListOrders(env, origin, session.user);
      }

      if (path === "/api/orders" && method === "POST") {
        const session = await currentSession(request, env);
        if (!session) return fail(401, "not_signed_in", "Sign in to place an order.", origin);
        return await handleCreateOrder(request, env, origin, session.user);
      }
    } catch (error) {
      return fail(500, "server_error", "The API hit an unexpected error.", origin);
    }

    return fail(404, "not_found", "Unknown endpoint.", origin);
  }
};
