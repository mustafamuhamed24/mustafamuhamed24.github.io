import ProductArt from "./ProductArt.jsx";
import Rating from "./Rating.jsx";
import { money } from "../lib/format.js";

export default function ProductCard({ product, onOpen, onAdd }) {
  return (
    <article className="card">
      <button
        type="button"
        className="card-art"
        onClick={() => onOpen(product)}
        aria-label={`View ${product.name}`}
      >
        <ProductArt product={product} />
        {product.wasPrice ? (
          <span className="badge-sale">
            Save {money(product.wasPrice - product.price)}
          </span>
        ) : null}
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
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onAdd(product, 1)}>
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}
