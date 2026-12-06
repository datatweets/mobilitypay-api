const Database = require('better-sqlite3');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  loyalty_tier TEXT NOT NULL DEFAULT 'none'
);

CREATE TABLE IF NOT EXISTS wallets (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  balance_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'MYR'
);

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY,
  wallet_id INTEGER NOT NULL REFERENCES wallets(id),
  type TEXT NOT NULL,              -- 'topup' | 'payment' | 'refund'
  amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL,            -- 'completed' | 'failed'
  merchant TEXT,
  refund_of INTEGER REFERENCES transactions(id),
  idempotency_key TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_refund_idempotency
  ON transactions(wallet_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
`;

function createDb(file = ':memory:') {
  const db = new Database(file);
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  return db;
}

module.exports = { createDb };
