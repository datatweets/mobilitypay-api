const { setup } = require('./helpers');

describe('POST /wallets/:id/payments (no loyalty discount)', () => {
  // Wallet 3 belongs to a user with no loyalty tier, so no discount applies.
  async function fundedApp() {
    const ctx = setup();
    await ctx.request.post('/wallets/3/topup').set('x-user-id', '3').send({ amount_cents: 5000 });
    return ctx;
  }

  test('charges the wallet and records a completed transaction', async () => {
    const { request, db } = await fundedApp();
    const res = await request
      .post('/wallets/3/payments')
      .set('x-user-id', '3')
      .send({ amount_cents: 1200, merchant: 'Station Alpha' });

    expect(res.status).toBe(201);
    expect(res.body.charged_cents).toBe(1200);
    expect(res.body.balance_cents).toBe(3800);

    const tx = db.prepare("SELECT * FROM transactions WHERE type = 'payment' AND wallet_id = 3").get();
    expect(tx.status).toBe('completed');
    expect(tx.merchant).toBe('Station Alpha');
  });

  test('402 and a failed transaction when funds are insufficient', async () => {
    const { request, db } = await fundedApp();
    const res = await request
      .post('/wallets/3/payments')
      .set('x-user-id', '3')
      .send({ amount_cents: 9000, merchant: 'Station Alpha' });

    expect(res.status).toBe(402);
    expect(res.body.error).toBe('insufficient_funds');
    expect(db.prepare('SELECT balance_cents FROM wallets WHERE id = 3').get().balance_cents).toBe(5000);
    expect(db.prepare("SELECT status FROM transactions WHERE wallet_id = 3 AND type = 'payment'").get().status).toBe(
      'failed'
    );
  });

  test.each([
    [{ merchant: 'X' }, 'invalid_amount'],
    [{ amount_cents: 0, merchant: 'X' }, 'invalid_amount'],
    [{ amount_cents: 1.5, merchant: 'X' }, 'invalid_amount'],
    [{ amount_cents: 300000, merchant: 'X' }, 'amount_too_large'],
    [{ amount_cents: 100 }, 'invalid_merchant'],
    [{ amount_cents: 100, merchant: '   ' }, 'invalid_merchant'],
  ])('400 for invalid body %j', async (body, error) => {
    const { request } = await fundedApp();
    const res = await request.post('/wallets/3/payments').set('x-user-id', '3').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe(error);
  });

  test('403 when paying from someone else\'s wallet', async () => {
    const { request } = await fundedApp();
    const res = await request
      .post('/wallets/1/payments')
      .set('x-user-id', '3')
      .send({ amount_cents: 100, merchant: 'Station Alpha' });
    expect(res.status).toBe(403);
  });
});
