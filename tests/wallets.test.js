const { setup } = require('./helpers');

describe('GET /health', () => {
  test('returns ok', async () => {
    const { request } = setup();
    const res = await request.get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('GET /wallets/:id', () => {
  test('returns the owner\'s balance', async () => {
    const { request } = setup();
    const res = await request.get('/wallets/1').set('x-user-id', '1');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 1, balance_cents: 10000, currency: 'MYR' });
  });

  test('401 without x-user-id', async () => {
    const { request } = setup();
    const res = await request.get('/wallets/1');
    expect(res.status).toBe(401);
  });

  test('403 for another user\'s wallet', async () => {
    const { request } = setup();
    const res = await request.get('/wallets/1').set('x-user-id', '2');
    expect(res.status).toBe(403);
  });

  test('404 for an unknown wallet', async () => {
    const { request } = setup();
    const res = await request.get('/wallets/999').set('x-user-id', '1');
    expect(res.status).toBe(404);
  });
});

describe('POST /wallets/:id/topup', () => {
  test('adds funds and returns the new balance', async () => {
    const { request } = setup();
    const res = await request.post('/wallets/3/topup').set('x-user-id', '3').send({ amount_cents: 2500 });
    expect(res.status).toBe(201);
    expect(res.body.balance_cents).toBe(2500);
  });

  test.each([[0], [-5], [10.5], ['100'], [600000], [null]])('rejects invalid amount %p', async (amount) => {
    const { request } = setup();
    const res = await request.post('/wallets/3/topup').set('x-user-id', '3').send({ amount_cents: amount });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('invalid_amount');
  });

  test('403 when topping up someone else\'s wallet', async () => {
    const { request } = setup();
    const res = await request.post('/wallets/1/topup').set('x-user-id', '3').send({ amount_cents: 100 });
    expect(res.status).toBe(403);
  });
});
