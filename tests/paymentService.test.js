const { calculateCharge, validatePayment, PaymentError } = require('../src/services/paymentService');

describe('calculateCharge', () => {
  test.each([
    [1000, 'none', 1000],
    [1000, 'gold', 950],
    [1000, 'silver', 980],
    [1999, 'gold', 1899],
    [1000, undefined, 1000],
  ])('amount %p tier %p => %p', (amount, tier, expected) => {
    expect(calculateCharge(amount, tier)).toBe(expected);
  });
});

describe('validatePayment', () => {
  test('accepts a valid payment', () => {
    expect(validatePayment({ amount_cents: 100, merchant: 'Station Alpha' })).toEqual({ amount: 100, merchant: 'Station Alpha' });
  });
  test('throws PaymentError for bad input', () => {
    expect(() => validatePayment({ amount_cents: -1, merchant: 'X' })).toThrow(PaymentError);
    expect(() => validatePayment()).toThrow(PaymentError);
  });
});
