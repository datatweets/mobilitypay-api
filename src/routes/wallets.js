const express = require('express');
const { requireWalletOwner } = require('../auth');

module.exports = function walletRoutes(db) {
  const router = express.Router();

  router.get('/:id', requireWalletOwner(db), (req, res) => {
    const { id, balance_cents, currency } = req.wallet;
    res.json({ id, balance_cents, currency });
  });

  router.post('/:id/topup', requireWalletOwner(db), (req, res) => {
    const { amount_cents } = req.body;
    if (!Number.isInteger(amount_cents) || amount_cents <= 0 || amount_cents > 500000) {
      return res.status(400).json({ error: 'invalid_amount' });
    }

    const apply = db.transaction(() => {
      db.prepare('UPDATE wallets SET balance_cents = balance_cents + ? WHERE id = ?').run(amount_cents, req.wallet.id);
      db.prepare(
        "INSERT INTO transactions (wallet_id, type, amount_cents, status) VALUES (?, 'topup', ?, 'completed')"
      ).run(req.wallet.id, amount_cents);
      return db.prepare('SELECT balance_cents FROM wallets WHERE id = ?').get(req.wallet.id);
    });

    res.status(201).json({ balance_cents: apply().balance_cents });
  });

  return router;
};
