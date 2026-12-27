import ProductArt from "./ProductArt.jsx";
import Rating from "./Rating.jsx";
import { money } from "../lib/format.js";

export default function ProductCard({ product, onOpen, onAdd, onWish, wished }) {
  const out = product.stock === 0;
  const low = product.stock > 0 && product.stock <= 8;

  return (
    <article className="card">
      <button type="button" className="card-art" onClick={() => onOpen(product)} aria-label={`View ${product.name}`}>
        <ProductArt product={product} />
      </button>

      {product.wasPrice ? <span className="badge-sale">Save {money(product.wasPrice - product.price)}</span> : null}
      {out ? <span className="badge-stock">Sold out</span> : low ? <span className="badge-stock is-low">{product.stock} left</span> : null}

      <button
        type="button"
        className={`wish-button ${wished ? "is-on" : ""}`}
        onClick={() => onWish(product)}
        aria-pressed={wished}
        aria-label={wished ? `Remove ${product.name} from saved items` : `Save ${product.name}`}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path d="M12 20s-7-4.4-7-9.2A4 4 0 0 1 12 8a4 4 0 0 1 7 2.8C19 15.6 12 20 12 20Z" fill={wished ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      </button>

      <div className="card-body">
        <p className="card-cat">{product.category}</p>
        <h3 className="card-title">
          <button type="button" onClick={() => onOpen(product)}>
            {product.name}
          </button>
        </h3>
        <Rating value={product.rating} reviews={product.reviews} />

        <div className="card-foot">
          <p className="price">
            {money(product.price)}
            {product.wasPrice ? <s>{money(product.wasPrice)}</s> : null}
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onAdd(product, 1)} disabled={out}>
            {out ? "Sold out" : "Add to cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
