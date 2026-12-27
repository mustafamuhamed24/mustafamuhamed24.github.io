import { useState } from "react";
import ProductArt from "./ProductArt.jsx";
import Rating from "./Rating.jsx";
import { money } from "../lib/format.js";

export default function ProductDetail({ product, onBack, onAdd }) {
  const [qty, setQty] = useState(1);
  const step = (delta) => setQty((current) => Math.min(product.stock, Math.max(1, current + delta)));

  return (
    <article className="detail">
      <button type="button" className="back" onClick={onBack}>
        ← All products
      </button>

      <div className="detail-grid">
        <div className="detail-art">
          <ProductArt product={product} />
        </div>

        <div className="detail-info">
          <p className="card-cat">{product.category}</p>
          <h2>{product.name}</h2>
          <Rating value={product.rating} reviews={product.reviews} size={15} />

          <p className="detail-price">
            {money(product.price)}
            {product.wasPrice ? <s>{money(product.wasPrice)}</s> : null}
            {product.wasPrice ? (
              <span className="save">
                Save {Math.round((1 - product.price / product.wasPrice) * 100)}%
              </span>
            ) : null}
          </p>

          <p className="detail-desc">{product.description}</p>

          <ul className="features">
            {product.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>

          <div className="buy-row">
            <div className="stepper" role="group" aria-label="Quantity">
              <button type="button" onClick={() => step(-1)} disabled={qty <= 1} aria-label="Decrease quantity">
                −
              </button>
              <span aria-live="polite">{qty}</span>
              <button type="button" onClick={() => step(1)} disabled={qty >= product.stock} aria-label="Increase quantity">
                +
              </button>
            </div>

            <button type="button" className="btn btn-primary" onClick={() => onAdd(product, qty)}>
              Add {qty > 1 ? `${qty} ` : ""}to cart
            </button>
          </div>

          <ul className="reassure">
            <li>{product.stock > 0 ? `In stock · ${product.stock} left` : "Out of stock"}</li>
            <li>Free delivery over EGP 1,500</li>
            <li>14-day returns</li>
          </ul>
        </div>
      </div>
    </article>
  );
}
