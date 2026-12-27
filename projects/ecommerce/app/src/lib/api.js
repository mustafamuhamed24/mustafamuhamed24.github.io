/**
 * Client for the Nile Market API (Cloudflare Worker, see ../../worker).
 * VITE_API_BASE overrides the base URL, which is how the storefront is pointed
 * at a local worker during development.
 */
export const API_BASE = (
  import.meta.env.VITE_API_BASE || "https://nile-market-api.hallaha-app.workers.dev"
).replace(/\/$/, "");

const TOKEN_KEY = "nile-market-token";

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* private mode: the session just does not survive a reload */
  }
}

async function request(path, { method = "GET", body, timeout = 4000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const error = new Error((data && data.message) || `Request failed (${response.status})`);
      error.status = response.status;
      error.code = data && data.error;
      error.fields = data && data.fields;
      throw error;
    }

    return data;
  } finally {
    clearTimeout(timer);
  }
}

/* catalogue */

export async function fetchProducts() {
  const data = await request("/api/products");
  if (!data || !Array.isArray(data.products)) throw new Error("Unexpected response from the API");
  return data.products;
}

/* accounts */

export async function signUp({ name, email, password }) {
  const data = await request("/api/auth/signup", {
    method: "POST",
    body: { name, email, password },
    timeout: 8000
  });
  setToken(data.token);
  return data.user;
}

export async function signIn({ email, password }) {
  const data = await request("/api/auth/login", {
    method: "POST",
    body: { email, password },
    timeout: 8000
  });
  setToken(data.token);
  return data.user;
}

export async function currentUser() {
  if (!getToken()) return null;
  try {
    const data = await request("/api/auth/me");
    return data.user;
  } catch (error) {
    if (error.status === 401) setToken(null);
    throw error;
  }
}

export async function signOut() {
  try {
    await request("/api/auth/logout", { method: "POST" });
  } catch {
    /* the local token is dropped either way */
  }
  setToken(null);
}

/* orders */

export async function postOrder(payload) {
  const data = await request("/api/orders", { method: "POST", body: payload, timeout: 8000 });
  if (!data || !data.order) throw new Error("Unexpected response from the API");
  return data.order;
}

export async function fetchOrders() {
  const data = await request("/api/orders");
  return Array.isArray(data.orders) ? data.orders : [];
}

/* reviews */

export async function fetchReviews(productId) {
  const data = await request(`/api/products/${encodeURIComponent(productId)}/reviews`);
  return {
    reviews: Array.isArray(data.reviews) ? data.reviews : [],
    average: data.average || 0,
    count: data.count || 0
  };
}

export async function postReview(productId, { rating, body }) {
  const data = await request(`/api/products/${encodeURIComponent(productId)}/reviews`, {
    method: "POST",
    body: { rating, body },
    timeout: 8000
  });
  return data.review;
}

/* coupons */

export async function validateCoupon(code) {
  return request("/api/coupons/validate", { method: "POST", body: { code }, timeout: 6000 });
}

/* one order */

export async function fetchOrder(id) {
  const data = await request(`/api/orders/${encodeURIComponent(id)}`);
  return data.order;
}

export async function advanceOrder(id, status) {
  const data = await request(`/api/orders/${encodeURIComponent(id)}/status`, {
    method: "POST",
    body: { status }
  });
  return data.order;
}
