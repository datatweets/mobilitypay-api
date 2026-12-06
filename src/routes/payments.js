const express = require('express');
const { requireWalletOwner } = require('../auth');

// NOTE FOR WORKSHOP (Module 6): this handler does too much on purpose.
// It validates input, looks up the user's tier, calculates a discount,
// moves money and records the transaction, all inline.
module.exports = function paymentRoutes(db) {
  const router = express.Router();

  router.post('/:id/payments', requireWalletOwner(db), (req, res) => {
    const body = req.body || {};
    const amount = body.amount_cents;
    const merchant = body.merchant;

    if (amount === undefined || amount === null) {
      return res.status(400).json({ error: 'invalid_amount' });
    }
    if (!Number.isInteger(amount)) {
      return res.status(400).json({ error: 'invalid_amount' });
    }
    if (amount <= 0) {
      return res.status(400).json({ error: 'invalid_amount' });
    }
    if (amount > 200000) {
      return res.status(400).json({ error: 'amount_too_large' });
    }
    if (typeof merchant !== 'string' || merchant.trim() === '' || merchant.length > 60) {
      return res.status(400).json({ error: 'invalid_merchant' });
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.wallet.user_id);

    let charge = amount;
    if (user.loyalty_tier === 'gold') {
      charge = Math.round(amount * (1 - 0.05));
    } else if (user.loyalty_tier === 'silver') {
      charge = Math.round(amount * (1 - 0.02));
    }

    if (req.wallet.balance_cents < charge) {
      db.prepare(
        "INSERT INTO transactions (wallet_id, type, amount_cents, status, merchant) VALUES (?, 'payment', ?, 'failed', ?)"
      ).run(req.wallet.id, amount, merchant);
      return res.status(402).json({ error: 'insufficient_funds' });
    }

    const result = db.transaction(() => {
      db.prepare('UPDATE wallets SET balance_cents = balance_cents - ? WHERE id = ?').run(charge, req.wallet.id);
      const info = db
        .prepare(
          "INSERT INTO transactions (wallet_id, type, amount_cents, status, merchant) VALUES (?, 'payment', ?, 'completed', ?)"
        )
        .run(req.wallet.id, charge, merchant);
      const wallet = db.prepare('SELECT balance_cents FROM wallets WHERE id = ?').get(req.wallet.id);
      return { transaction_id: info.lastInsertRowid, balance_cents: wallet.balance_cents };
    })();

    res.status(201).json({
      transaction_id: result.transaction_id,
      charged_cents: charge,
      balance_cents: result.balance_cents,
    });
  });

  return router;
};
