BEGIN;
SELECT id, balance FROM wallets WHERE id IN (1, 2) ORDER BY id FOR UPDATE;
UPDATE wallets SET balance = balance - 100 WHERE id = 1;
UPDATE wallets SET balance = balance + 100 WHERE id = 2;
COMMIT;
