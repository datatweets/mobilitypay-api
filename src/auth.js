// Simplified workshop auth: the caller identifies itself with an `x-user-id` header.
// A real system would use verified tokens. Routes that touch a wallet should
// call requireWalletOwner so one user cannot read or change another user's wallet.

function requireWalletOwner(db) {
  return (req, res, next) => {
    const userId = Number(req.header('x-user-id'));
    if (!Number.isInteger(userId)) {
      return res.status(401).json({ error: 'unauthenticated' });
    }
    const wallet = db.prepare('SELECT * FROM wallets WHERE id = ?').get(req.params.id);
    if (!wallet) {
      return res.status(404).json({ error: 'wallet_not_found' });
    }
    if (wallet.user_id !== userId) {
      return res.status(403).json({ error: 'forbidden' });
    }
    req.wallet = wallet;
    next();
  };
}

module.exports = { requireWalletOwner };
