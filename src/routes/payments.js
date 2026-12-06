const express = require('express');
const { requireWalletOwner } = require('../auth');
const { processPayment, PaymentError } = require('../services/paymentService');

module.exports = function paymentRoutes(db) {
  const router = express.Router();

  router.post('/:id/payments', requireWalletOwner(db), (req, res, next) => {
    try {
      res.status(201).json(processPayment(db, req.wallet, req.body));
    } catch (err) {
      if (err instanceof PaymentError) return res.status(err.status).json({ error: err.code });
      next(err);
    }
  });

  return router;
};
