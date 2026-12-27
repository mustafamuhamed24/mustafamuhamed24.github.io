-- Demo account used by the "Try the demo account" button.
-- Email: demo@nilemarket.test   Password: demo1234
-- Stored as a PBKDF2-SHA256 hash (100000 iterations, per-user salt); the plain
-- password is not in this file or in the database.
INSERT OR REPLACE INTO users (id, email, name, password_hash, created_at)
VALUES (
  'demo-user',
  'demo@nilemarket.test',
  'Demo Shopper',
  'pbkdf2$100000$ipQIS45Cy/K/rg49/vPw4g==$OUbn8S7MItXE1QfOIZw1bX/UVq2dCW/XfxG6xBksK3I=',
  '2026-01-01T00:00:00.000Z'
);
