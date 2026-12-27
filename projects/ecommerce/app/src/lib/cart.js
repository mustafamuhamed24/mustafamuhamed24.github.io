export const FREE_SHIPPING_FROM = 1500;
export const SHIPPING_FEE = 60;
const STORAGE_KEY = "nile-market-cart";

/** Cart state is a list of { id, qty } lines. */
export function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const existing = state.find((line) => line.id === action.id);
      if (existing) {
        return state.map((line) =>
          line.id === action.id ? { ...line, qty: line.qty + action.qty } : line
        );
      }
      return [...state, { id: action.id, qty: action.qty }];
    }
    case "setQty": {
      if (action.qty <= 0) return state.filter((line) => line.id !== action.id);
      return state.map((line) =>
        line.id === action.id ? { ...line, qty: action.qty } : line
      );
    }
    case "remove":
      return state.filter((line) => line.id !== action.id);
    case "clear":
      return [];
    default:
      return state;
  }
}

export function loadCart() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((line) => line && typeof line.id === "string" && Number.isFinite(line.qty))
      .map((line) => ({ id: line.id, qty: Math.min(99, Math.max(1, Math.round(line.qty))) }));
  } catch {
    return [];
  }
}

export function saveCart(lines) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    /* private mode: the cart simply does not survive a reload */
  }
}

export function summarise(lines, products) {
  const items = lines
    .map((line) => {
      const product = products.find((item) => item.id === line.id);
      return product ? { ...line, product, lineTotal: product.price * line.qty } : null;
    })
    .filter(Boolean);

  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = items.length === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;

  return { items, count, subtotal, shipping, total: subtotal + shipping };
}
