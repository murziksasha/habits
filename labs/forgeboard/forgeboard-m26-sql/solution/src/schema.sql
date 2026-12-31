CREATE TABLE wallets (
  id BIGINT PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id),
  balance BIGINT NOT NULL CHECK (balance >= 0)
);

CREATE INDEX idx_orders_status_created ON orders (status, created_at DESC);
