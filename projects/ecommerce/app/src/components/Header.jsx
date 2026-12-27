export default function Header({ cartCount, onOpenCart, cartButtonRef, user, onSignIn, onSignOut, onOrders }) {
  return (
    <>
      <div className="promo">
        <p>Demo storefront · free delivery over EGP 1,500 · no real payments are taken</p>
      </div>

      <header className="topbar">
        <div className="shell topbar-inner">
          <a className="brand" href="../../index.html">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path
                  d="M6 8h12l-1.2 10.4a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 8Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path d="M9.4 8V6.6a2.6 2.6 0 0 1 5.2 0V8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <span className="brand-text">
              Nile Market
              <span>Full-stack demo · React + Workers</span>
            </span>
          </a>

          <div className="topbar-actions">
            <a className="text-link back-portfolio" href="../../index.html">
              ← Back to portfolio
            </a>

            {user ? (
              <>
                <button type="button" className="text-link as-button" onClick={onOrders}>
                  My orders
                </button>
                <span className="who" title={user.email}>
                  {user.name.split(" ")[0]}
                </span>
                <button type="button" className="text-link as-button" onClick={onSignOut}>
                  Sign out
                </button>
              </>
            ) : (
              <button type="button" className="text-link as-button" onClick={onSignIn}>
                Sign in
              </button>
            )}

            <button className="cart-button" type="button" onClick={onOpenCart} ref={cartButtonRef}>
              <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                <path
                  d="M4 5h2l2.2 9.4a2 2 0 0 0 2 1.6h6.6a2 2 0 0 0 2-1.5L20.4 8H7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="10" cy="19.5" r="1.4" fill="currentColor" />
                <circle cx="17" cy="19.5" r="1.4" fill="currentColor" />
              </svg>
              Cart
              <span className="cart-count" aria-live="polite">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
