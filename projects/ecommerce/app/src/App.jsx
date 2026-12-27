import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import Toolbar from "./components/Toolbar.jsx";
import ProductGrid from "./components/ProductGrid.jsx";
import ProductDetail from "./components/ProductDetail.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import Checkout from "./components/Checkout.jsx";
import Confirmation from "./components/Confirmation.jsx";
import Auth from "./components/Auth.jsx";
import Orders from "./components/Orders.jsx";
import { products as localCatalogue } from "./data/products.js";
import {
  currentUser,
  fetchOrders,
  fetchProducts,
  postOrder,
  signOut
} from "./lib/api.js";
import { cartReducer, loadCart, saveCart, summarise } from "./lib/cart.js";
import { orderNumber } from "./lib/format.js";

const sorters = {
  featured: () => 0,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
  name: (a, b) => a.name.localeCompare(b.name)
};

export default function App() {
  const [cart, dispatch] = useReducer(cartReducer, undefined, loadCart);
  const [catalogue, setCatalogue] = useState(null);
  const [apiState, setApiState] = useState("loading");
  const [user, setUser] = useState(null);
  const [view, setView] = useState("store");
  const [authMode, setAuthMode] = useState("signin");
  const [afterAuth, setAfterAuth] = useState("store");
  const [activeId, setActiveId] = useState(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [cartOpen, setCartOpen] = useState(false);
  const [order, setOrder] = useState(null);
  const [orders, setOrders] = useState([]);
  const [ordersState, setOrdersState] = useState({ loading: false, error: "" });
  const cartButtonRef = useRef(null);

  // The shelf comes from the API. If it cannot be reached, the bundled
  // catalogue keeps the page usable and a small note says so.
  useEffect(() => {
    let cancelled = false;

    fetchProducts()
      .then((list) => {
        if (cancelled) return;
        setCatalogue(list);
        setApiState("api");
      })
      .catch(() => {
        if (cancelled) return;
        setCatalogue(localCatalogue);
        setApiState("local");
      });

    currentUser()
      .then((signedIn) => {
        if (!cancelled && signedIn) setUser(signedIn);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const summary = useMemo(() => summarise(cart, catalogue || []), [cart, catalogue]);
  const active = catalogue ? catalogue.find((product) => product.id === activeId) || null : null;

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [view, activeId]);

  const loadOrders = async () => {
    setOrdersState({ loading: true, error: "" });
    try {
      const list = await fetchOrders();
      setOrders(list);
      setOrdersState({ loading: false, error: "" });
    } catch (error) {
      setOrdersState({
        loading: false,
        error:
          error.status === 401
            ? "Your session has ended. Sign in again to see your orders."
            : "The API is not answering right now."
      });
    }
  };

  const openOrders = () => {
    setView("orders");
    loadOrders();
  };

  const openAuth = (mode, returnTo) => {
    setAuthMode(mode);
    setAfterAuth(returnTo);
    setView("auth");
  };

  const signedIn = (signedUser) => {
    setUser(signedUser);
    setView(afterAuth === "orders" ? "orders" : afterAuth === "checkout" ? "checkout" : "store");
    if (afterAuth === "orders") loadOrders();
  };

  const handleSignOut = async () => {
    await signOut();
    setUser(null);
    setOrders([]);
    setView("store");
  };

  const visible = useMemo(() => {
    if (!catalogue) return [];
    const needle = query.trim().toLowerCase();
    const list = catalogue.filter((product) => {
      const inCategory = category === "All" || product.category === category;
      if (!inCategory) return false;
      if (!needle) return true;
      return `${product.name} ${product.category} ${product.blurb}`.toLowerCase().includes(needle);
    });

    return sorters[sort] ? [...list].sort(sorters[sort]) : list;
  }, [catalogue, query, category, sort]);

  const addToCart = (product, qty) => {
    dispatch({ type: "add", id: product.id, qty });
    setCartOpen(true);
  };

  const openProduct = (product) => {
    setActiveId(product.id);
    setView("product");
  };

  const closeCart = () => {
    setCartOpen(false);
    cartButtonRef.current?.focus();
  };

  const goToCheckout = () => {
    setCartOpen(false);
    setView("checkout");
  };

  const placeOrder = async (details) => {
    const items = cart.map((line) => ({ id: line.id, qty: line.qty }));

    try {
      const placed = await postOrder({ items, customer: details.customer, payment: details.payment });

      setOrder({
        number: placed.number,
        total: placed.total,
        subtotal: placed.subtotal,
        shipping: placed.shipping,
        count: placed.itemCount,
        payment: placed.payment,
        governorate: placed.customer.governorate,
        email: placed.customer.email,
        customer: placed.customer.name,
        eta: placed.deliveryEstimate,
        source: "api"
      });
      dispatch({ type: "clear" });
      setView("confirmation");
      return { ok: true };
    } catch (error) {
      if (error.status === 422 && error.fields) {
        return { ok: false, fields: error.fields };
      }
      if (error.status === 401) {
        return { ok: false, signIn: true };
      }

      // The API is not answering: finish the order in the browser so the demo
      // still works, and say where the order came from.
      setOrder({
        number: orderNumber(),
        total: summary.total,
        subtotal: summary.subtotal,
        shipping: summary.shipping,
        count: summary.count,
        payment: details.payment,
        governorate: details.customer.governorate,
        email: details.customer.email,
        customer: details.customer.name,
        eta: "3–5 working days",
        source: "local"
      });
      dispatch({ type: "clear" });
      setView("confirmation");
      return { ok: true, offline: true };
    }
  };

  const backToStore = () => {
    setView("store");
    setActiveId(null);
  };

  return (
    <div className="app">
      <Header
        cartCount={summary.count}
        onOpenCart={() => setCartOpen(true)}
        cartButtonRef={cartButtonRef}
        user={user}
        onSignIn={() => openAuth("signin", view === "orders" ? "orders" : "store")}
        onSignOut={handleSignOut}
        onOrders={openOrders}
      />

      <main className="shell main">
        {apiState === "local" ? (
          <p className="api-note" role="status">
            <span aria-hidden="true">●</span>
            The live API is not answering, so this page is showing its bundled catalogue. Signing in and
            placing orders need the API.
          </p>
        ) : null}

        {view === "store" ? (
          <>
            <div className="store-head">
              <div>
                <p className="eyebrow">Full-stack demo</p>
                <h1>Everything for the everyday</h1>
                <p className="lede">
                  Thirteen products across electronics, home, fashion and fitness, priced in Egyptian
                  pounds and served by a REST API. Filter, search and sort the shelf, open a product,
                  then sign in and take the cart through to an order.
                </p>
              </div>
            </div>

            {catalogue === null ? (
              <p className="loading" role="status">
                Loading the catalogue…
              </p>
            ) : (
              <>
                <Toolbar
                  query={query}
                  onQuery={setQuery}
                  category={category}
                  onCategory={setCategory}
                  sort={sort}
                  onSort={setSort}
                  resultCount={visible.length}
                />

                <ProductGrid
                  products={visible}
                  onOpen={openProduct}
                  onAdd={addToCart}
                  hasFilters={query !== "" || category !== "All"}
                  onReset={() => {
                    setQuery("");
                    setCategory("All");
                    setSort("featured");
                  }}
                />
              </>
            )}
          </>
        ) : null}

        {view === "product" && active ? (
          <ProductDetail product={active} onBack={backToStore} onAdd={addToCart} />
        ) : null}

        {view === "auth" ? (
          <Auth
            mode={authMode}
            onMode={setAuthMode}
            onSignedIn={signedIn}
            onCancel={() => setView(afterAuth === "checkout" ? "checkout" : "store")}
          />
        ) : null}

        {view === "orders" ? (
          user ? (
            <Orders
              orders={orders}
              loading={ordersState.loading}
              error={ordersState.error}
              onRetry={loadOrders}
              onStore={backToStore}
            />
          ) : (
            <div className="empty">
              <h3>Sign in to see your orders</h3>
              <p>Orders are kept against your account, so the API needs to know who you are.</p>
              <button type="button" className="btn btn-primary" onClick={() => openAuth("signin", "orders")}>
                Sign in
              </button>
            </div>
          )
        ) : null}

        {view === "checkout" ? (
          summary.items.length === 0 ? (
            <div className="empty">
              <h3>Your cart is empty</h3>
              <p>Add something to the cart and the checkout will open with your order summary.</p>
              <button type="button" className="btn btn-ghost" onClick={backToStore}>
                Browse products
              </button>
            </div>
          ) : user ? (
            <Checkout summary={summary} user={user} onBack={() => setView("store")} onPlaceOrder={placeOrder} />
          ) : (
            <section className="gate">
              <div className="gate-card">
                <p className="eyebrow">One step before checkout</p>
                <h2>Sign in to place this order</h2>
                <p>
                  The order is sent to the API and stored against your account, so it needs a signed-in
                  shopper. Your cart stays where it is.
                </p>
                <div className="gate-actions">
                  <button type="button" className="btn btn-primary" onClick={() => openAuth("signin", "checkout")}>
                    Sign in
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => openAuth("signup", "checkout")}>
                    Create an account
                  </button>
                </div>
              </div>
            </section>
          )
        ) : null}

        {view === "confirmation" && order ? (
          <Confirmation
            order={order}
            onBackToStore={backToStore}
            onOrders={user ? openOrders : null}
          />
        ) : null}
      </main>

      <footer className="site-footer">
        <div className="shell">
          <p>
            Nile Market is a full-stack demo: a React storefront over a Cloudflare Worker API with D1 for
            accounts and orders. Products, prices and orders are sample data.
          </p>
          <p>
            <a href="../../index.html">Back to the portfolio</a>
          </p>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        summary={summary}
        onClose={closeCart}
        onSetQty={(id, qty) => dispatch({ type: "setQty", id, qty })}
        onRemove={(id) => dispatch({ type: "remove", id })}
        onCheckout={goToCheckout}
        onContinue={() => {
          setCartOpen(false);
          setView("store");
        }}
      />
    </div>
  );
}
