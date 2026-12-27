import { useState } from "react";
import { categories } from "../data/products.js";

const sorts = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "name", label: "Name: A to Z" }
];

const ratings = [
  { value: 0, label: "Any rating" },
  { value: 4, label: "4 stars and up" },
  { value: 4.5, label: "4.5 stars and up" }
];

export default function Toolbar({
  category,
  onCategory,
  sort,
  onSort,
  resultCount,
  priceMin,
  priceMax,
  bounds,
  onPriceMin,
  onPriceMax,
  minRating,
  onMinRating,
  inStockOnly,
  onInStockOnly,
  onReset,
  activeFilters
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="toolbar">
      <div className="filters-bar">
        <div className="chips" role="group" aria-label="Filter by category">
          {categories.map((name) => (
            <button key={name} type="button" className="chip" aria-pressed={category === name} onClick={() => onCategory(name)}>
              {name}
            </button>
          ))}
        </div>

        <div className="filter-actions">
          <button type="button" className="filter-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            Filters
            {activeFilters > 0 ? <span className="dot" aria-hidden="true" /> : null}
            {activeFilters > 0 ? ` ${activeFilters}` : ""}
          </button>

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

      {open ? (
        <div className="filter-panel">
          <div className="filter-group">
            <h4>Price</h4>
            <div className="price-range">
              <div className="row">
                <input
                  type="number"
                  min={bounds[0]}
                  max={bounds[1]}
                  value={priceMin}
                  onChange={(event) => onPriceMin(event.target.value)}
                  aria-label="Minimum price"
                />
                <span>—</span>
                <input
                  type="number"
                  min={bounds[0]}
                  max={bounds[1]}
                  value={priceMax}
                  onChange={(event) => onPriceMax(event.target.value)}
                  aria-label="Maximum price"
                />
              </div>
              <input
                type="range"
                min={bounds[0]}
                max={bounds[1]}
                step={50}
                value={priceMax === "" ? bounds[1] : priceMax}
                onChange={(event) => onPriceMax(event.target.value)}
                aria-label="Maximum price slider"
              />
            </div>
          </div>

          <div className="filter-group">
            <h4>Rating</h4>
            <div className="rating-options">
              {ratings.map((option) => (
                <label className="check" key={option.value}>
                  <input
                    type="radio"
                    name="rating"
                    checked={minRating === option.value}
                    onChange={() => onMinRating(option.value)}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Availability</h4>
            <div className="stock-options">
              <label className="check">
                <input type="checkbox" checked={inStockOnly} onChange={(event) => onInStockOnly(event.target.checked)} />
                In stock only
              </label>
            </div>
          </div>

          <div className="filter-foot">
            <span className="result-count" aria-live="polite">
              <strong>{resultCount}</strong> {resultCount === 1 ? "product" : "products"}
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
              Clear filters
            </button>
          </div>
        </div>
      ) : (
        <p className="result-count" aria-live="polite">
          <strong>{resultCount}</strong> {resultCount === 1 ? "product" : "products"}
        </p>
      )}
    </div>
  );
}
