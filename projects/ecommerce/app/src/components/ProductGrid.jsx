import ProductCard from "./ProductCard.jsx";

export default function ProductGrid({ products, loading, onOpen, onAdd, onWish, wishlist, onReset, hasFilters }) {
  if (loading) {
    return (
      <div className="grid" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, index) => (
          <div className="skeleton skeleton-card" key={index} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="empty">
        <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 16l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <h3>Nothing matches those filters</h3>
        <p>Try a different word or a wider price range. The whole catalogue is thirteen products.</p>
        {hasFilters ? (
          <button type="button" className="btn btn-ghost" onClick={onReset}>
            Clear filters
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onOpen={onOpen}
          onAdd={onAdd}
          onWish={onWish}
          wished={wishlist.includes(product.id)}
        />
      ))}
    </div>
  );
}
