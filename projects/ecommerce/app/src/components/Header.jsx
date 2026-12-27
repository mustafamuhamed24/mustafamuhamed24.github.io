import { useEffect, useMemo, useRef, useState } from "react";
import ProductArt from "./ProductArt.jsx";
import { money } from "../lib/format.js";

export default function Header({
  cartCount,
  wishCount,
  onOpenCart,
  cartButtonRef,
  user,
  onSignIn,
  onSignOut,
  onOrders,
  onWishlist,
  onHome,
  query,
  onQuery,
  products,
  onPick
}) {
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (needle.length < 2 || !products) return [];
    return products
      .filter((product) =>
        `${product.name} ${product.category} ${product.blurb}`.toLowerCase().includes(needle)
      )
      .slice(0, 5);
  }, [query, products]);

  const open = focused && query.trim().length >= 2 && matches.length > 0;

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        setFocused(false);
        setMenuOpen(false);
        setSearchOpen(false);
      }
      if (event.key === "/" && document.activeElement !== searchRef.current) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const pick = (product) => {
    setFocused(false);
    onPick(product);
  };

  const onSearchKeyDown = (event) => {
    if (!open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, matches.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, -1));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      pick(matches[activeIndex]);
      setActiveIndex(-1);
    }
  };

  return (
    <>
      <div className="promo">
        <p>
          Free delivery over <strong>EGP 1,500</strong> · use <strong>NILE10</strong> for 10% off
          <span className="promo-extra"> · cash on delivery</span>
        </p>
      </div>

      <header className={`topbar ${searchOpen ? "is-searching" : ""}`}>
        <div className="shell topbar-inner">
          <button type="button" className="menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            </svg>
          </button>

          <button type="button" className="brand" onClick={onHome} style={{ background: "none", border: 0, cursor: "pointer", padding: 0 }}>
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path d="M6 8h12l-1.2 10.4a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 8Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M9.4 8V6.6a2.6 2.6 0 0 1 5.2 0V8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <span className="brand-text">
              Nile Market
              <span>Cairo &amp; Alexandria</span>
            </span>
          </button>

          <div className="header-search">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M16 16l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => {
                onQuery(event.target.value);
                setActiveIndex(-1);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => window.setTimeout(() => setFocused(false), 140)}
              onKeyDown={onSearchKeyDown}
              placeholder="Search products, press / to jump here"
              aria-label="Search products"
              aria-expanded={open}
              role="combobox"
              aria-controls="search-suggestions"
            />

            <button
              type="button"
              className="search-close"
              onClick={() => {
                setSearchOpen(false);
                setFocused(false);
              }}
              aria-label="Close search"
            >
              ✕
            </button>

            {open ? (
              <ul className="suggestions" id="search-suggestions" role="listbox">
                {matches.map((product, index) => (
                  <li key={product.id} role="option" aria-selected={index === activeIndex}>
                    <button
                      type="button"
                      className={`suggestion ${index === activeIndex ? "is-active" : ""}`}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => pick(product)}
                    >
                      <span className="suggestion-art">
                        <ProductArt product={product} />
                      </span>
                      <span>
                        <span className="suggestion-name">{product.name}</span>
                        <span className="suggestion-meta">{product.category}</span>
                      </span>
                      <span className="suggestion-price">{money(product.price)}</span>
                    </button>
                  </li>
                ))}
                <li>
                  <button type="button" className="suggestion-all" onMouseDown={(event) => event.preventDefault()} onClick={() => setFocused(false)}>
                    Show all results for “{query.trim()}” →
                  </button>
                </li>
              </ul>
            ) : null}
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="icon-button search-toggle"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="M16 16l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>

            <button type="button" className="icon-action is-wish" onClick={onWishlist}>
              <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                <path d="M12 20s-7-4.4-7-9.2A4 4 0 0 1 12 8a4 4 0 0 1 7 2.8C19 15.6 12 20 12 20Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
              </svg>
              <span className="label">Saved</span>
              {wishCount > 0 ? <span className="count">{wishCount}</span> : null}
            </button>

            {user ? (
              <>
                <button type="button" className="icon-action is-orders" onClick={onOrders}>
                  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                    <path d="M6 3.5h12v17l-3-1.8-3 1.8-3-1.8-3 1.8Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                    <path d="M9 8.5h6M9 12.5h6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  </svg>
                  <span className="label">Orders</span>
                </button>
                <span className="who" title={user.email}>
                  {user.name.split(" ")[0]}
                </span>
                <button type="button" className="text-link as-button sign-out" onClick={onSignOut}>
                  Sign out
                </button>
                <button
                  type="button"
                  className="avatar-button"
                  onClick={() => setMenuOpen(true)}
                  aria-label={`Account menu for ${user.email}`}
                  title={user.email}
                >
                  {user.name.trim().charAt(0).toUpperCase()}
                </button>
              </>
            ) : (
              <button type="button" className="icon-action" onClick={onSignIn} aria-label="Sign in">
                <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                  <circle cx="12" cy="8.5" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
                  <path d="M5 20a7 7 0 0 1 14 0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
                <span className="label">Sign in</span>
              </button>
            )}

            <button className="cart-button" type="button" onClick={onOpenCart} ref={cartButtonRef}>
              <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                <path d="M4 5h2l2.2 9.4a2 2 0 0 0 2 1.6h6.6a2 2 0 0 0 2-1.5L20.4 8H7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="10" cy="19.5" r="1.4" fill="currentColor" />
                <circle cx="17" cy="19.5" r="1.4" fill="currentColor" />
              </svg>
              <span className="cart-label">Cart</span>
              <span className="cart-count" aria-live="polite">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-nav ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        <div className="mobile-nav-scrim" onClick={() => setMenuOpen(false)} />
        <nav className="mobile-nav-panel" aria-label="Menu">
          <div className="mobile-nav-head">
            <strong>Nile Market</strong>
            <button type="button" className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              ✕
            </button>
          </div>
          {user ? <p className="mobile-nav-user">{user.email}</p> : null}
          <button type="button" className="nav-item" onClick={() => { setMenuOpen(false); onHome(); }}>
            Store
          </button>
          <button type="button" className="nav-item" onClick={() => { setMenuOpen(false); onWishlist(); }}>
            Saved items {wishCount > 0 ? `(${wishCount})` : ""}
          </button>
          {user ? (
            <>
              <button type="button" className="nav-item" onClick={() => { setMenuOpen(false); onOrders(); }}>
                My orders
              </button>
              <button type="button" className="nav-item" onClick={() => { setMenuOpen(false); onSignOut(); }}>
                Sign out
              </button>
            </>
          ) : (
            <button type="button" className="nav-item" onClick={() => { setMenuOpen(false); onSignIn(); }}>
              Sign in
            </button>
          )}
          <a href="../../index.html">Back to the portfolio</a>
        </nav>
      </div>
    </>
  );
}
