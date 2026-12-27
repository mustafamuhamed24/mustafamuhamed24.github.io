export default function Rating({ value, reviews, size = 13 }) {
  const rounded = Math.round(value);
  return (
    <p className="rating" aria-label={`Rated ${value} out of 5 from ${reviews} reviews`}>
      <span className="stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg key={star} viewBox="0 0 20 20" width={size} height={size} className={star <= rounded ? "on" : ""}>
            <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" />
          </svg>
        ))}
      </span>
      <span className="rating-text">
        {value.toFixed(1)}
        <span className="rating-reviews"> · {reviews} reviews</span>
      </span>
    </p>
  );
}
