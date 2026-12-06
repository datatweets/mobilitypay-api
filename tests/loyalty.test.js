const { setup } = require('./helpers');

// Regression tests for "gold member balance shows fractional cents" (seeded defect, Module 5).
describe('loyalty discount keeps money in whole cents', () => {
  test('gold tier (5%) charges a whole number of cents', async () => {
    const { request } = setup();
    const res = await request.post('/wallets/1/payments').set('x-user-id', '1').send({ amount_cents: 1999, merchant: 'Station Alpha' });
    expect(res.status).toBe(201);
    expect(Number.isInteger(res.body.charged_cents)).toBe(true);
    expect(res.body.charged_cents).toBe(1899); // 1899.05 rounds to 1899
    expect(res.body.balance_cents).toBe(8101);
  });

  test('silver tier (2%) charges a whole number of cents', async () => {
    const { request } = setup();
    const res = await request.post('/wallets/2/payments').set('x-user-id', '2').send({ amount_cents: 1555, merchant: 'Station Bravo' });
    expect(Number.isInteger(res.body.charged_cents)).toBe(true);
    expect(res.body.charged_cents).toBe(1524); // 1523.9 rounds to 1524
  });

  test('stored balance and transaction amount are integers', async () => {
    const { request, db } = setup();
    await request.post('/wallets/1/payments').set('x-user-id', '1').send({ amount_cents: 1999, merchant: 'Station Alpha' });
    const bal = db.prepare('SELECT balance_cents FROM wallets WHERE id = 1').get().balance_cents;
    const tx = db.prepare("SELECT amount_cents FROM transactions WHERE wallet_id = 1 AND type = 'payment' ORDER BY id DESC").get();
    expect(Number.isInteger(bal)).toBe(true);
    expect(Number.isInteger(tx.amount_cents)).toBe(true);
  });
});
