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
import OrderDetail from "./components/OrderDetail.jsx";
import Wishlist from "./components/Wishlist.jsx";
import Toasts from "./components/Toasts.jsx";
import { products as localCatalogue } from "./data/products.js";
import { currentUser, fetchOrders, fetchProducts, postOrder, signOut } from "./lib/api.js";
import { cartReducer, loadCart, saveCart, summarise } from "./lib/cart.js";
import { loadWishlist, saveWishlist } from "./lib/wishlist.js";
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
  const [wishlist, setWishlist] = useState(loadWishlist);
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
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [order, setOrder] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);
  const [orders, setOrders] = useState([]);
  const [ordersState, setOrdersState] = useState({ loading: false, error: "" });
  const [toasts, setToasts] = useState([]);
  const cartButtonRef = useRef(null);

  const pushToast = (message, actionLabel, action) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
    setToasts((current) => [...current.slice(-2), { id, message, actionLabel, action }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3800);
  };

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

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveWishlist(wishlist);
  }, [wishlist]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [view, activeId]);

  const summary = useMemo(() => summarise(cart, catalogue || []), [cart, catalogue]);
  const active = catalogue ? catalogue.find((product) => product.id === activeId) || null : null;
  const bounds = useMemo(() => {
    if (!catalogue || catalogue.length === 0) return [0, 4000];
    const prices = catalogue.map((product) => product.price);
    return [Math.min(...prices), Math.max(...prices)];
  }, [catalogue]);

  const visible = useMemo(() => {
    if (!catalogue) return [];
    const needle = query.trim().toLowerCase();
    const min = priceMin === "" ? 0 : Number(priceMin);
    const max = priceMax === "" ? Number.POSITIVE_INFINITY : Number(priceMax);

    const list = catalogue.filter((product) => {
      if (category !== "All" && product.category !== category) return false;
      if (product.price < min || product.price > max) return false;
      if (product.rating < minRating) return false;
      if (inStockOnly && product.stock === 0) return false;
      if (!needle) return true;
      return `${product.name} ${product.category} ${product.blurb}`.toLowerCase().includes(needle);
    });

    return sorters[sort] ? [...list].sort(sorters[sort]) : list;
  }, [catalogue, query, category, sort, priceMin, priceMax, minRating, inStockOnly]);

  const activeFilters =
    (priceMin !== "" ? 1 : 0) + (priceMax !== "" ? 1 : 0) + (minRating > 0 ? 1 : 0) + (inStockOnly ? 1 : 0);

  const resetFilters = () => {
    setQuery("");
    setCategory("All");
    setSort("featured");
    setPriceMin("");
    setPriceMax("");
    setMinRating(0);
    setInStockOnly(false);
  };

  const addToCart = (product, qty) => {
    dispatch({ type: "add", id: product.id, qty });
    setCartOpen(true);
    pushToast(`${product.name} added to the cart`);
  };

  const toggleWish = (product) => {
    setWishlist((current) => {
      const has = current.includes(product.id);
      pushToast(has ? `${product.name} removed from saved items` : `${product.name} saved`, has ? undefined : "View saved", has ? undefined : () => setView("wishlist"));
      return has ? current.filter((id) => id !== product.id) : [...current, product.id];
    });
  };

  const openProduct = (product) => {
    setActiveId(product.id);
    setView("product");
  };

  const openAuth = (mode, returnTo) => {
    setAuthMode(mode);
    setAfterAuth(returnTo);
    setView("auth");
  };

  const loadOrders = async () => {
    setOrdersState({ loading: true, error: "" });
    try {
      const list = await fetchOrders();
      setOrders(list);
      setOrdersState({ loading: false, error: "" });
    } catch (error) {
      setOrdersState({
        loading: false,
        error: error.status === 401 ? "Your session has ended. Sign in again to see your orders." : "The API is not answering right now."
      });
    }
  };

  const openOrders = () => {
    setView("orders");
    loadOrders();
  };

  const signedIn = (signedUser) => {
    setUser(signedUser);
    setView(
      afterAuth === "orders" ? "orders" : afterAuth === "checkout" ? "checkout" : afterAuth === "product" ? "product" : "store"
    );
    if (afterAuth === "orders") loadOrders();
  };

  const handleSignOut = async () => {
    await signOut();
    setUser(null);
    setOrders([]);
    setView("store");
    pushToast("Signed out");
  };

  const placeOrder = async (details) => {
    const items = cart.map((line) => ({ id: line.id, qty: line.qty }));

    try {
      const placed = await postOrder({ items, customer: details.customer, payment: details.payment, coupon: details.coupon });

      setOrder({
        id: placed.id,
        number: placed.number,
        total: placed.total,
        subtotal: placed.subtotal,
        discount: placed.discount,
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
      if (error.status === 422 && error.fields) return { ok: false, fields: error.fields };
      if (error.status === 401) return { ok: false, signIn: true };

      setOrder({
        number: orderNumber(),
        total: summary.total,
        subtotal: summary.subtotal,
        discount: 0,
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
    setActiveOrder(null);
  };

  const related = useMemo(() => {
    if (!active || !catalogue) return [];
    return catalogue.filter((item) => item.id !== active.id && item.category === active.category).slice(0, 4);
  }, [active, catalogue]);

  const wishProducts = useMemo(
    () => (catalogue ? wishlist.map((id) => catalogue.find((product) => product.id === id)).filter(Boolean) : []),
    [catalogue, wishlist]
  );

  return (
    <div className="app">
      <Header
        cartCount={summary.count}
        wishCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
        cartButtonRef={cartButtonRef}
        user={user}
        onSignIn={() => openAuth("signin", view === "product" ? "product" : "store")}
        onSignOut={handleSignOut}
        onOrders={openOrders}
        onWishlist={() => setView("wishlist")}
        onHome={backToStore}
        query={query}
        onQuery={(value) => {
          setQuery(value);
          if (view !== "store") setView("store");
        }}
        products={catalogue}
        onPick={(product) => {
          setQuery("");
          openProduct(product);
        }}
      />

      <main className="shell main">
        {apiState === "local" ? (
          <p className="api-note" role="status">
            <span aria-hidden="true">●</span>
            We cannot reach the store right now, so you are seeing a saved catalogue. Signing in, reviews and
            orders are unavailable until the connection is back.
          </p>
        ) : null}

        {view === "store" ? (
          <>
            <section className="hero-band">
              <p className="eyebrow">Everyday essentials</p>
              <h1>Everyday things, chosen well</h1>
              <p>
                Electronics, home, fashion and fitness, picked for daily use and priced in Egyptian pounds.
                Order online with cash on delivery, free delivery over EGP 1,500, and 14 days to change your mind.
              </p>
              <ul className="hero-trust">
                <li>
                  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                    <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Free delivery over EGP 1,500
                </li>
                <li>
                  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                    <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  14-day returns
                </li>
                <li>
                  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                    <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Cash on delivery
                </li>
                <li>
                  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                    <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Support 9am–9pm
                </li>
              </ul>
            </section>

            <Toolbar
              category={category}
              onCategory={setCategory}
              sort={sort}
              onSort={setSort}
              resultCount={visible.length}
              priceMin={priceMin}
              priceMax={priceMax}
              bounds={bounds}
              onPriceMin={setPriceMin}
              onPriceMax={setPriceMax}
              minRating={minRating}
              onMinRating={setMinRating}
              inStockOnly={inStockOnly}
              onInStockOnly={setInStockOnly}
              onReset={resetFilters}
              activeFilters={activeFilters}
            />

            <ProductGrid
              products={visible}
              loading={catalogue === null}
              onOpen={openProduct}
              onAdd={addToCart}
              onWish={toggleWish}
              wishlist={wishlist}
              hasFilters={query !== "" || category !== "All" || activeFilters > 0}
              onReset={resetFilters}
            />
          </>
        ) : null}

        {view === "product" && active ? (
          <ProductDetail
            product={active}
            related={related}
            onBack={backToStore}
            onAdd={addToCart}
            onWish={toggleWish}
            wishlist={wishlist}
            onOpen={openProduct}
            user={user}
            onToast={pushToast}
            onSignIn={() => openAuth("signin", "product")}
          />
        ) : null}

        {view === "wishlist" ? (
          <Wishlist
            products={wishProducts}
            wishlist={wishlist}
            onOpen={openProduct}
            onAdd={addToCart}
            onWish={toggleWish}
            onStore={backToStore}
          />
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
              onOpenOrder={(selected) => {
                setActiveOrder(selected);
                setView("order");
              }}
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

        {view === "order" && activeOrder ? (
          <OrderDetail order={activeOrder} onBack={openOrders} onToast={pushToast} />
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
                  The order is sent to the API and stored against your account, so it needs a signed-in shopper.
                  Your cart stays where it is.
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
            onOrders={
              user
                ? () => {
                    setView("orders");
                    loadOrders();
                  }
                : null
            }
          />
        ) : null}
      </main>

      <footer className="site-footer">
        <div className="shell">
          <p>Demo store. No real payments are taken.</p>
          <p>
            <a href="../../index.html">Back to the portfolio</a>
          </p>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        summary={summary}
        onClose={() => {
          setCartOpen(false);
          cartButtonRef.current?.focus();
        }}
        onSetQty={(id, qty) => dispatch({ type: "setQty", id, qty })}
        onRemove={(id) => dispatch({ type: "remove", id })}
        onCheckout={() => {
          setCartOpen(false);
          setView("checkout");
        }}
        onContinue={() => {
          setCartOpen(false);
          setView("store");
        }}
      />

      <Toasts
        toasts={toasts}
        onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))}
        onAction={(toast) => {
          toast.action?.();
          setToasts((current) => current.filter((item) => item.id !== toast.id));
        }}
      />
    </div>
  );
}
