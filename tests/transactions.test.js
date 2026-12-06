const { setup } = require('./helpers');

const asOwner = (ctx, path) => ctx.request.get(path).set('x-user-id', path.startsWith('/wallets/2') ? '2' : '1');

describe('GET /wallets/:id/transactions', () => {
  test('lists transactions newest first', async () => {
    const res = await asOwner(setup(), '/wallets/1/transactions');
    expect(res.status).toBe(200);
    expect(res.body.transactions.map((t) => t.type)).toEqual(['payment', 'topup']);
  });

  test('filters by type', async () => {
    const res = await asOwner(setup(), '/wallets/1/transactions?type=topup');
    expect(res.body.transactions).toHaveLength(1);
    expect(res.body.transactions[0].type).toBe('topup');
  });

  test('filters by merchant substring', async () => {
    const res = await asOwner(setup(), '/wallets/2/transactions?merchant=Bravo');
    expect(res.body.transactions).toHaveLength(1);
    expect(res.body.transactions[0].merchant).toBe('Station Bravo');
  });
});

describe('access control and input safety (Module 7)', () => {
  test('401 without x-user-id', async () => {
    const res = await setup().request.get('/wallets/1/transactions');
    expect(res.status).toBe(401);
  });

  test('403 for another user\'s history', async () => {
    const res = await setup().request.get('/wallets/2/transactions').set('x-user-id', '1');
    expect(res.status).toBe(403);
  });

  test('SQL injection in merchant filter cannot reach other wallets', async () => {
    const { request } = setup();
    const res = await request.get('/wallets/1/transactions').set('x-user-id', '1').query({ merchant: "zzz' OR wallet_id = 2 --" });
    expect(res.status).toBe(200);
    expect(res.body.transactions).toEqual([]);
  });

  test('SQL injection in type filter is rejected by the allow-list', async () => {
    const { request } = setup();
    const res = await request
      .get('/wallets/1/transactions')
      .set('x-user-id', '1')
      .query({ type: "x' UNION SELECT id, email, 0, loyalty_tier, name, '' FROM users --" });
    expect(res.status).toBe(400);
  });

  test('wildcards in the merchant filter are matched literally', async () => {
    const { request } = setup();
    const res = await request.get('/wallets/1/transactions').set('x-user-id', '1').query({ merchant: '%' });
    expect(res.body.transactions).toEqual([]);
  });
});
