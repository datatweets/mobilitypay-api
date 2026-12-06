const express = require('express');
const walletRoutes = require('./routes/wallets');
const paymentRoutes = require('./routes/payments');
const transactionRoutes = require('./routes/transactions');
const refundRoutes = require('./routes/refunds');

function createApp(db) {
  const app = express();
  app.use(express.json());

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  app.use('/wallets', walletRoutes(db));
  app.use('/wallets', paymentRoutes(db));
  app.use('/wallets', transactionRoutes(db));
  app.use('/wallets', refundRoutes(db));

  // Fallback error handler
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    res.status(500).json({ error: 'internal_error' });
  });

  return app;
}

module.exports = { createApp };
