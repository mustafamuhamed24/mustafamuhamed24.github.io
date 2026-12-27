-- Adds reviews, coupons and order discounts to an existing database.
ALTER TABLE orders ADD COLUMN discount INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN coupon TEXT;

CREATE TABLE IF NOT EXISTS reviews (
  id         TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  rating     INTEGER NOT NULL,
  body       TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id, created_at DESC);

CREATE TABLE IF NOT EXISTS coupons (
  code    TEXT PRIMARY KEY,
  percent INTEGER NOT NULL,
  active  INTEGER NOT NULL DEFAULT 1
);
INSERT OR IGNORE INTO coupons (code, percent, active) VALUES ('NILE10', 10, 1);
