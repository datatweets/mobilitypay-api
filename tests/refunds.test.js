const { setup } = require('./helpers');

// Reference tests for specs/refund-spec.md: one test per acceptance criterion, named with its AC number.
// Wallet 3 (no loyalty tier) tops up 5000 and pays 2000, so the refund maths has no discount.
async function paidApp() {
  const ctx = setup();
  await ctx.request.post('/wallets/3/topup').set('x-user-id', '3').send({ amount_cents: 5000 });
  const pay = await ctx.request
    .post('/wallets/3/payments')
    .set('x-user-id', '3')
    .send({ amount_cents: 2000, merchant: 'Station Alpha' });
  return { ...ctx, txId: pay.body.transaction_id };
}

const refund = (ctx, body, key = 'key-1', txId = ctx.txId) =>
  ctx.request
    .post(`/wallets/3/transactions/${txId}/refund`)
    .set('x-user-id', '3')
    .set('Idempotency-Key', key)
    .send(body);

const balance = async (ctx) => (await ctx.request.get('/wallets/3').set('x-user-id', '3')).body.balance_cents;
const refundRows = (ctx) => ctx.db.prepare("SELECT COUNT(*) AS n FROM transactions WHERE type = 'refund'").get().n;

describe('POST /wallets/:id/transactions/:txId/refund (specs/refund-spec.md)', () => {
  test('AC-1 full refund: no body refunds the whole payment and restores the balance', async () => {
    const ctx = await paidApp();
    const res = await refund(ctx, {});
    expect(res.status).toBe(201);
    expect(res.body.refunded_cents).toBe(2000);
    expect(res.body.balance_cents).toBe(5000);
  });

  test('AC-2 partial refund: refunds are allowed until the total reaches the amount charged', async () => {
    const ctx = await paidApp();
    const first = await refund(ctx, { amount_cents: 500 }, 'a');
    expect(first.status).toBe(201);
    expect(first.body.refunded_cents).toBe(500);
    const second = await refund(ctx, { amount_cents: 1500 }, 'b');
    expect(second.status).toBe(201);
    expect(second.body.balance_cents).toBe(5000);
  });

  test('AC-3 cap: a refund above the amount charged (after the loyalty discount) is 422 and changes nothing', async () => {
    const { request } = setup();
    // Aisha (gold tier, 5% off) pays 1000 and is charged 950.
    const pay = await request
      .post('/wallets/1/payments')
      .set('x-user-id', '1')
      .send({ amount_cents: 1000, merchant: 'Station Alpha' });
    expect(pay.body.charged_cents).toBe(950);
    const res = await request
      .post(`/wallets/1/transactions/${pay.body.transaction_id}/refund`)
      .set('x-user-id', '1')
      .set('Idempotency-Key', 'k')
      .send({ amount_cents: 951 });
    expect(res.status).toBe(422);
    expect(res.body.error).toBe('refund_exceeds_payment');
    expect((await request.get('/wallets/1').set('x-user-id', '1')).body.balance_cents).toBe(9050);
  });

  test('AC-4 nothing left: a fully refunded payment cannot be refunded again', async () => {
    const ctx = await paidApp();
    await refund(ctx, {}, 'a');
    const res = await refund(ctx, {}, 'b');
    expect(res.status).toBe(422);
    expect(res.body.error).toBe('already_fully_refunded');
  });

  test('AC-5 replay: the same key and amount returns 200 with the original refund and refunds only once', async () => {
    const ctx = await paidApp();
    const first = await refund(ctx, { amount_cents: 500 }, 'same');
    const again = await refund(ctx, { amount_cents: 500 }, 'same');
    expect(again.status).toBe(200);
    expect(again.body.refund_id).toBe(first.body.refund_id);
    expect(refundRows(ctx)).toBe(1);
    expect(await balance(ctx)).toBe(3500); // 5000 - 2000 + 500
  });

  test('AC-6 key reuse: the same key for another amount or another transaction is 409', async () => {
    const ctx = await paidApp();
    const other = await ctx.request
      .post('/wallets/3/payments')
      .set('x-user-id', '3')
      .send({ amount_cents: 300, merchant: 'Station Bravo' });
    await refund(ctx, { amount_cents: 500 }, 'same');
    const otherAmount = await refund(ctx, { amount_cents: 600 }, 'same');
    expect(otherAmount.status).toBe(409);
    expect(otherAmount.body.error).toBe('idempotency_key_reuse');
    const otherTx = await refund(ctx, { amount_cents: 100 }, 'same', other.body.transaction_id);
    expect(otherTx.status).toBe(409);
    expect(otherTx.body.error).toBe('idempotency_key_reuse');
    expect(refundRows(ctx)).toBe(1);
  });

  test('AC-7 key required: a missing or too-long Idempotency-Key is 400', async () => {
    const ctx = await paidApp();
    const missing = await ctx.request.post(`/wallets/3/transactions/${ctx.txId}/refund`).set('x-user-id', '3').send({});
    expect(missing.status).toBe(400);
    expect(missing.body.error).toBe('idempotency_key_required');
    const tooLong = await refund(ctx, {}, 'k'.repeat(65));
    expect(tooLong.status).toBe(400);
    expect(tooLong.body.error).toBe('idempotency_key_required');
    expect(refundRows(ctx)).toBe(0);
  });

  test('AC-8 amount validation: zero, negative, fractional and text amounts are 400', async () => {
    const ctx = await paidApp();
    for (const [i, amount] of [0, -1, 1.5, '500'].entries()) {
      const res = await refund(ctx, { amount_cents: amount }, `k${i}`);
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('invalid_amount');
    }
    expect(refundRows(ctx)).toBe(0);
  });

  test('AC-9 what can be refunded: only completed payments in this wallet', async () => {
    const ctx = await paidApp();
    const failed = await ctx.request
      .post('/wallets/3/payments')
      .set('x-user-id', '3')
      .send({ amount_cents: 9000, merchant: 'Station Alpha' });
    expect(failed.status).toBe(402);
    const idOf = (type, status) =>
      ctx.db.prepare('SELECT id FROM transactions WHERE wallet_id = 3 AND type = ? AND status = ?').get(type, status).id;
    const done = await refund(ctx, { amount_cents: 100 }, 'r');

    const notRefundable = [idOf('topup', 'completed'), idOf('payment', 'failed'), done.body.refund_id];
    for (const [i, txId] of notRefundable.entries()) {
      const res = await refund(ctx, {}, `n${i}`, txId);
      expect(res.status).toBe(422);
      expect(res.body.error).toBe('not_refundable');
    }

    const otherWalletPayment = ctx.db.prepare("SELECT id FROM transactions WHERE wallet_id = 1 AND type = 'payment'").get().id;
    for (const [i, txId] of [9999, otherWalletPayment].entries()) {
      const res = await refund(ctx, {}, `m${i}`, txId);
      expect(res.status).toBe(404);
      expect(res.body.error).toBe('transaction_not_found');
    }
  });

  test('AC-10 ownership: no caller is 401, another user is 403, an unknown wallet is 404, and nothing is refunded', async () => {
    const ctx = await paidApp();
    const path = `/wallets/3/transactions/${ctx.txId}/refund`;
    expect((await ctx.request.post(path).set('Idempotency-Key', 'k').send({})).status).toBe(401);
    expect((await ctx.request.post(path).set('x-user-id', '1').set('Idempotency-Key', 'k').send({})).status).toBe(403);
    const noWallet = await ctx.request
      .post(`/wallets/999/transactions/${ctx.txId}/refund`)
      .set('x-user-id', '3')
      .set('Idempotency-Key', 'k')
      .send({});
    expect(noWallet.status).toBe(404);
    expect(refundRows(ctx)).toBe(0);
    expect(await balance(ctx)).toBe(3000);
  });

  test('AC-11 record and visibility: the refund is its own transaction, listed in history, and the payment is unchanged', async () => {
    const ctx = await paidApp();
    const paymentBefore = ctx.db.prepare('SELECT * FROM transactions WHERE id = ?').get(ctx.txId);
    const res = await refund(ctx, { amount_cents: 500 });
    expect(ctx.db.prepare('SELECT * FROM transactions WHERE id = ?').get(res.body.refund_id)).toMatchObject({
      wallet_id: 3,
      type: 'refund',
      status: 'completed',
      amount_cents: 500,
      refund_of: ctx.txId,
    });
    expect(ctx.db.prepare('SELECT * FROM transactions WHERE id = ?').get(ctx.txId)).toEqual(paymentBefore);
    const history = await ctx.request.get('/wallets/3/transactions').set('x-user-id', '3');
    expect(history.body.transactions[0]).toMatchObject({ id: res.body.refund_id, type: 'refund', amount_cents: 500 });
  });

  test('AC-12 atomic: if the balance credit fails, no refund is recorded', async () => {
    const ctx = await paidApp();
    ctx.db.exec("CREATE TRIGGER fail_credit BEFORE UPDATE ON wallets BEGIN SELECT RAISE(ABORT, 'credit failed'); END;");
    const res = await refund(ctx, { amount_cents: 500 });
    expect(res.status).toBe(500);
    ctx.db.exec('DROP TRIGGER fail_credit');
    expect(refundRows(ctx)).toBe(0);
    expect(await balance(ctx)).toBe(3000);
  });
});
