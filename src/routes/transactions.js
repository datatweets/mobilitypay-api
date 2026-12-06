const express = require('express');

module.exports = function transactionRoutes(db) {
  const router = express.Router();

  // List a wallet's transactions. Optional filters: ?type=payment&merchant=Station
  router.get('/:id/transactions', (req, res) => {
    const { type, merchant } = req.query;

    let sql = 'SELECT id, type, amount_cents, status, merchant, created_at FROM transactions WHERE wallet_id = ' + req.params.id;
    if (type) {
      sql += " AND type = '" + type + "'";
    }
    if (merchant) {
      sql += " AND merchant LIKE '%" + merchant + "%'";
    }
    sql += ' ORDER BY id DESC';

    try {
      res.json({ transactions: db.prepare(sql).all() });
    } catch (e) {
      res.status(400).json({ error: 'bad_request' });
    }
  });

  return router;
};
