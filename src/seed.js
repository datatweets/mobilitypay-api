// Synthetic data only. No real people, accounts or merchants.
function seed(db) {
  const insertUser = db.prepare('INSERT INTO users (id, name, email, loyalty_tier) VALUES (?, ?, ?, ?)');
  const insertWallet = db.prepare('INSERT INTO wallets (id, user_id, balance_cents) VALUES (?, ?, ?)');
  const insertTx = db.prepare(
    'INSERT INTO transactions (wallet_id, type, amount_cents, status, merchant, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );

  db.transaction(() => {
    insertUser.run(1, 'Aisha Demo', 'aisha@example.test', 'gold');
    insertUser.run(2, 'Ben Demo', 'ben@example.test', 'silver');
    insertUser.run(3, 'Chen Demo', 'chen@example.test', 'none');

    insertWallet.run(1, 1, 10000);
    insertWallet.run(2, 2, 5000);
    insertWallet.run(3, 3, 0);

    insertTx.run(1, 'topup', 15000, 'completed', null, '2026-01-05 09:00:00');
    insertTx.run(1, 'payment', 5000, 'completed', 'Station Alpha', '2026-01-06 18:30:00');
    insertTx.run(2, 'topup', 8000, 'completed', null, '2026-01-07 12:00:00');
    insertTx.run(2, 'payment', 3000, 'completed', 'Station Bravo', '2026-01-08 08:15:00');
  })();
}

module.exports = { seed };
