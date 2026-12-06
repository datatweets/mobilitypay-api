const express = require('express');
const { requireWalletOwner } = require('../auth');

const TYPES = ['topup', 'payment', 'refund'];

module.exports = function transactionRoutes(db) {
  const router = express.Router();

  // List a wallet's transactions. Optional filters: ?type=payment&merchant=Station
  router.get('/:id/transactions', requireWalletOwner(db), (req, res) => {
    const { type, merchant } = req.query;

    if (type !== undefined && !TYPES.includes(type)) {
      return res.status(400).json({ error: 'invalid_type' });
    }
    if (merchant !== undefined && (typeof merchant !== 'string' || merchant.length > 60)) {
      return res.status(400).json({ error: 'invalid_merchant' });
    }

    const clauses = ['wallet_id = ?'];
    const params = [req.wallet.id];
    if (type) {
      clauses.push('type = ?');
      params.push(type);
    }
    if (merchant) {
      // Escape LIKE wildcards so user input is matched literally.
      clauses.push("merchant LIKE ? ESCAPE '\\'");
      params.push('%' + merchant.replace(/[\\%_]/g, '\\$&') + '%');
    }

    const sql =
      'SELECT id, type, amount_cents, status, merchant, created_at FROM transactions WHERE ' +
      clauses.join(' AND ') +
      ' ORDER BY id DESC';
    res.json({ transactions: db.prepare(sql).all(...params) });
  });

  return router;
};
