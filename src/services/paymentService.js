// Business rules for wallet payments, separated from HTTP concerns.

const MAX_PAYMENT_CENTS = 200000;
const TIER_DISCOUNT = { gold: 0.05, silver: 0.02 };

class PaymentError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

function validatePayment({ amount_cents: amount, merchant } = {}) {
  if (!Number.isInteger(amount) || amount <= 0) throw new PaymentError(400, 'invalid_amount');
  if (amount > MAX_PAYMENT_CENTS) throw new PaymentError(400, 'amount_too_large');
  if (typeof merchant !== 'string' || merchant.trim() === '' || merchant.length > 60) {
    throw new PaymentError(400, 'invalid_merchant');
  }
  return { amount, merchant };
}

// Amount actually charged after the loyalty discount, always whole cents.
function calculateCharge(amountCents, loyaltyTier) {
  const discount = TIER_DISCOUNT[loyaltyTier] || 0;
  return Math.round(amountCents * (1 - discount));
}

function recordTransaction(db, walletId, amount, status, merchant) {
  return db
    .prepare("INSERT INTO transactions (wallet_id, type, amount_cents, status, merchant) VALUES (?, 'payment', ?, ?, ?)")
    .run(walletId, amount, status, merchant);
}

function processPayment(db, wallet, input) {
  const { amount, merchant } = validatePayment(input);
  const user = db.prepare('SELECT loyalty_tier FROM users WHERE id = ?').get(wallet.user_id);
  const charge = calculateCharge(amount, user.loyalty_tier);

  if (wallet.balance_cents < charge) {
    recordTransaction(db, wallet.id, amount, 'failed', merchant);
    throw new PaymentError(402, 'insufficient_funds');
  }

  return db.transaction(() => {
    db.prepare('UPDATE wallets SET balance_cents = balance_cents - ? WHERE id = ?').run(charge, wallet.id);
    const info = recordTransaction(db, wallet.id, charge, 'completed', merchant);
    const { balance_cents } = db.prepare('SELECT balance_cents FROM wallets WHERE id = ?').get(wallet.id);
    return { transaction_id: info.lastInsertRowid, charged_cents: charge, balance_cents };
  })();
}

module.exports = { processPayment, validatePayment, calculateCharge, PaymentError };
