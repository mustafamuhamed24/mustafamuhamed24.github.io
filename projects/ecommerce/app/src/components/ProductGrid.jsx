import ProductCard from "./ProductCard.jsx";

export default function ProductGrid({ products, onOpen, onAdd, onReset, hasFilters }) {
  if (products.length === 0) {
    return (
      <div className="empty">
        <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 16l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <h3>Nothing matches that search</h3>
        <p>Try a different word, or clear the filters to see the whole catalogue.</p>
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
        <ProductCard key={product.id} product={product} onOpen={onOpen} onAdd={onAdd} />
      ))}
    </div>
  );
}
