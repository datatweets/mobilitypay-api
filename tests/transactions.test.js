const { setup } = require('./helpers');

describe('GET /wallets/:id/transactions', () => {
  test('lists transactions newest first', async () => {
    const { request } = setup();
    const res = await request.get('/wallets/1/transactions');
    expect(res.status).toBe(200);
    expect(res.body.transactions.map((t) => t.type)).toEqual(['payment', 'topup']);
  });

  test('filters by type', async () => {
    const { request } = setup();
    const res = await request.get('/wallets/1/transactions?type=topup');
    expect(res.body.transactions).toHaveLength(1);
    expect(res.body.transactions[0].type).toBe('topup');
  });

  test('filters by merchant substring', async () => {
    const { request } = setup();
    const res = await request.get('/wallets/2/transactions?merchant=Bravo');
    expect(res.body.transactions).toHaveLength(1);
    expect(res.body.transactions[0].merchant).toBe('Station Bravo');
  });
});
