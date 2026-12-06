const express = require('express');
const { requireWalletOwner } = require('../auth');

// POST /wallets/:id/transactions/:txId/refund
// Header: Idempotency-Key (required). Body: { amount_cents? } (defaults to the remaining refundable amount).
module.exports = function refundRoutes(db) {
  const router = express.Router();

  router.post('/:id/transactions/:txId/refund', requireWalletOwner(db), (req, res) => {
    const key = req.header('Idempotency-Key');
    if (!key || key.length > 64) {
      return res.status(400).json({ error: 'idempotency_key_required' });
    }

    const original = db
      .prepare('SELECT * FROM transactions WHERE id = ? AND wallet_id = ?')
      .get(req.params.txId, req.wallet.id);
    if (!original) return res.status(404).json({ error: 'transaction_not_found' });
    if (original.type !== 'payment' || original.status !== 'completed') {
      return res.status(422).json({ error: 'not_refundable' });
    }

    const requested = (req.body || {}).amount_cents;
    if (requested !== undefined && (!Number.isInteger(requested) || requested <= 0)) {
      return res.status(400).json({ error: 'invalid_amount' });
    }

    // Replay of an earlier request with the same key returns the original result.
    const previous = db
      .prepare('SELECT * FROM transactions WHERE wallet_id = ? AND idempotency_key = ?')
      .get(req.wallet.id, key);
    if (previous) {
      const same = previous.refund_of === original.id && (requested === undefined || requested === previous.amount_cents);
      if (!same) return res.status(409).json({ error: 'idempotency_key_reuse' });
      const { balance_cents } = db.prepare('SELECT balance_cents FROM wallets WHERE id = ?').get(req.wallet.id);
      return res.status(200).json({ refund_id: previous.id, refunded_cents: previous.amount_cents, balance_cents });
    }

    const result = db.transaction(() => {
      const { refunded } = db
        .prepare("SELECT COALESCE(SUM(amount_cents), 0) AS refunded FROM transactions WHERE type = 'refund' AND refund_of = ?")
        .get(original.id);
      const remaining = original.amount_cents - refunded;
      const amount = requested === undefined ? remaining : requested;
      if (amount > remaining) return { error: 'refund_exceeds_payment' };
      if (amount <= 0) return { error: 'already_fully_refunded' };

      const info = db
        .prepare(
          "INSERT INTO transactions (wallet_id, type, amount_cents, status, merchant, refund_of, idempotency_key) VALUES (?, 'refund', ?, 'completed', ?, ?, ?)"
        )
        .run(req.wallet.id, amount, original.merchant, original.id, key);
      db.prepare('UPDATE wallets SET balance_cents = balance_cents + ? WHERE id = ?').run(amount, req.wallet.id);
      const { balance_cents } = db.prepare('SELECT balance_cents FROM wallets WHERE id = ?').get(req.wallet.id);
      return { refund_id: info.lastInsertRowid, refunded_cents: amount, balance_cents };
    })();

    if (result.error) return res.status(422).json({ error: result.error });
    res.status(201).json(result);
  });

  return router;
};
