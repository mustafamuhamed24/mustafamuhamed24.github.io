import { categories } from "../data/products.js";

const sorts = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "name", label: "Name: A to Z" }
];

export default function Toolbar({
  query,
  onQuery,
  category,
  onCategory,
  sort,
  onSort,
  resultCount
}) {
  return (
    <div className="toolbar">
      <div className="filters">
        <div className="chips" role="group" aria-label="Filter by category">
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              className="chip"
              aria-pressed={category === name}
              onClick={() => onCategory(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="controls">
          <div className="search">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M16 16l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              placeholder="Search products"
              aria-label="Search products"
            />
          </div>

          <label className="sort">
            <span>Sort</span>
            <select value={sort} onChange={(event) => onSort(event.target.value)} aria-label="Sort products">
              {sorts.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <p className="result-count" aria-live="polite">
        {resultCount === 0
          ? "No products match"
          : `${resultCount} ${resultCount === 1 ? "product" : "products"}`}
      </p>
    </div>
  );
}
