import { useEffect, useState } from "react";
import ProductArt from "./ProductArt.jsx";
import ProductCard from "./ProductCard.jsx";
import Rating from "./Rating.jsx";
import { money } from "../lib/format.js";
import { fetchReviews, postReview } from "../lib/api.js";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

function variants(product) {
  const [a, b] = product.tone;
  return [
    { ...product },
    { ...product, tone: [b, a] },
    { ...product, tone: ["#fdf8ec", a] }
  ];
}

export default function ProductDetail({ product, related, onBack, onAdd, onWish, wishlist, onOpen, user, onToast, onSignIn }) {
  const [qty, setQty] = useState(1);
  const [shot, setShot] = useState(0);
  const [reviews, setReviews] = useState({ list: [], average: 0, count: 0, loading: true });
  const [form, setForm] = useState({ rating: 5, body: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const wished = wishlist.includes(product.id);
  const out = product.stock === 0;
  const low = product.stock > 0 && product.stock <= 8;

  useEffect(() => {
    let cancelled = false;
    setQty(1);
    setShot(0);
    setForm({ rating: 5, body: "" });
    setErrors({});
    setReviews((current) => ({ ...current, loading: true }));

    fetchReviews(product.id)
      .then((data) => {
        if (!cancelled) setReviews({ list: data.reviews, average: data.average, count: data.count, loading: false });
      })
      .catch(() => {
        if (!cancelled) setReviews({ list: [], average: 0, count: 0, loading: false });
      });

    return () => {
      cancelled = true;
    };
  }, [product.id]);

  const step = (delta) => setQty((current) => Math.min(product.stock, Math.max(1, current + delta)));

  const submitReview = async (event) => {
    event.preventDefault();
    if (!user) {
      onSignIn();
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      const review = await postReview(product.id, form);
      setReviews((current) => ({
        list: [review, ...current.list],
        count: current.count + 1,
        average: Math.round(((current.average * current.count + review.rating) / (current.count + 1)) * 10) / 10,
        loading: false
      }));
      setForm({ rating: 5, body: "" });
      onToast("Review posted");
    } catch (error) {
      if (error.fields) setErrors(error.fields);
      else onToast("Could not post the review right now");
    } finally {
      setBusy(false);
    }
  };

  const gallery = variants(product);

  return (
    <article className="detail">
      <button type="button" className="back" onClick={onBack}>
        ← All products
      </button>

      <div className="detail-grid">
        <div className="gallery">
          <div className="gallery-main">
            <ProductArt product={gallery[shot]} />
          </div>
          <div className="gallery-thumbs">
            {gallery.map((variant, index) => (
              <button
                key={index}
                type="button"
                className={`thumb ${index === shot ? "is-active" : ""}`}
                onClick={() => setShot(index)}
                aria-label={`View image ${index + 1} of ${product.name}`}
                aria-pressed={index === shot}
              >
                <ProductArt product={variant} />
              </button>
            ))}
          </div>
        </div>

        <div className="detail-info">
          <p className="card-cat">{product.category}</p>
          <h2>{product.name}</h2>
          <Rating value={product.rating} reviews={product.reviews} size={15} />

          <p className="detail-price">
            {money(product.price)}
            {product.wasPrice ? <s>{money(product.wasPrice)}</s> : null}
            {product.wasPrice ? <span className="save">Save {Math.round((1 - product.price / product.wasPrice) * 100)}%</span> : null}
          </p>

          <p className={`stock-line ${out ? "is-out" : low ? "is-low" : ""}`}>
            <span className="dot" aria-hidden="true" />
            {out ? "Sold out" : low ? `Only ${product.stock} left in stock` : `In stock · ${product.stock} available`}
          </p>

          <p className="detail-desc">{product.description}</p>

          <ul className="features">
            {product.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>

          <div className="buy-row">
            <div className="stepper" role="group" aria-label="Quantity">
              <button type="button" onClick={() => step(-1)} disabled={qty <= 1} aria-label="Decrease quantity">−</button>
              <span aria-live="polite">{qty}</span>
              <button type="button" onClick={() => step(1)} disabled={qty >= product.stock} aria-label="Increase quantity">+</button>
            </div>

            <button type="button" className="btn btn-primary" onClick={() => onAdd(product, qty)} disabled={out}>
              Add {qty > 1 ? `${qty} ` : ""}to cart
            </button>

            <button type="button" className={`btn btn-ghost ${wished ? "is-on" : ""}`} onClick={() => onWish(product)} aria-pressed={wished}>
              {wished ? "♥ Saved" : "♡ Save"}
            </button>
          </div>

          <ul className="reassure">
            <li>Free delivery over EGP 1,500</li>
            <li>14-day returns</li>
            <li>Cash on delivery or card</li>
          </ul>
        </div>
      </div>

      <section className="reviews">
        <div className="reviews-head">
          <h3>Reviews</h3>
          <div className="review-score">
            <strong>{reviews.count ? reviews.average.toFixed(1) : "—"}</strong>
            <span className="rating-text">{reviews.count ? `${reviews.count} ${reviews.count === 1 ? "review" : "reviews"}` : "No reviews yet"}</span>
          </div>

          <form className="review-form" onSubmit={submitReview}>
            <h4>{user ? "Write a review" : "Sign in to write a review"}</h4>

            <div className="star-picker" role="group" aria-label="Your rating">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  className={value <= form.rating ? "on" : ""}
                  onClick={() => setForm((current) => ({ ...current, rating: value }))}
                  aria-label={`${value} star${value > 1 ? "s" : ""}`}
                >
                  <svg viewBox="0 0 20 20" width="20" height="20">
                    <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" />
                  </svg>
                </button>
              ))}
            </div>

            <div className={`field ${errors.body ? "has-error" : ""}`}>
              <textarea
                rows="3"
                value={form.body}
                onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
                placeholder="What did you think of it?"
                aria-label="Your review"
              />
              {errors.body ? <p className="error">{errors.body}</p> : null}
            </div>

            <button type="submit" className="btn btn-dark btn-block" disabled={busy}>
              {busy ? "Posting…" : user ? "Post review" : "Sign in to review"}
            </button>
          </form>
        </div>

        <div>
          {reviews.loading ? (
            <div className="skeleton" style={{ height: 120 }} />
          ) : reviews.list.length === 0 ? (
            <p className="loading">No reviews yet. Yours would be the first.</p>
          ) : (
            <ul className="review-list">
              {reviews.list.map((review) => (
                <li className="review" key={review.id}>
                  <div className="review-head">
                    <span className="review-name">{review.name}</span>
                    <span className="review-date">{dateFormat.format(new Date(review.createdAt))}</span>
                  </div>
                  <Rating value={review.rating} reviews={0} size={12} />
                  <p className="review-body">{review.body}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {related.length > 0 ? (
        <section className="related">
          <h3>More in {product.category}</h3>
          <div className="grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} onOpen={onOpen} onAdd={onAdd} onWish={onWish} wished={wishlist.includes(item.id)} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
