# Spec: Refund a completed payment

Status: agreed  |  Owner: workshop facilitator

## 1. Goal
A wallet owner can get money back for a completed payment, in full or in parts, so their balance is restored when something goes wrong at a station. Refunds must be safe to retry and must never return more than was charged.

## 2. API contract

| Item | Contract |
|---|---|
| Route | `POST /wallets/:id/transactions/:txId/refund` |
| Auth | Wallet owner only (`x-user-id`), same behavior as the other wallet routes |
| Header | `Idempotency-Key` required, 1 to 64 characters |
| Body | optional `{ "amount_cents": <positive integer> }`; omitted means the whole remaining refundable amount |
| Success | `201 { refund_id, refunded_cents, balance_cents }` |
| Replay | the same request again returns `200` with the same body |
| Errors | `{ "error": "<code>" }`: see the acceptance criteria |

## 3. Acceptance criteria

- **AC-1 Full refund.** Given a completed payment of N cents, when the owner posts a refund with a valid key and no body, then the response is `201` with `refunded_cents = N` and the wallet balance rises by N.
- **AC-2 Partial refund.** Given a completed payment, when the owner refunds `a` cents with `0 < a <= remaining`, then the response is `201` with `refunded_cents = a`; further refunds are allowed until the total reaches the amount charged.
- **AC-3 Cap.** Given earlier refunds, when a new refund would push the total above the amount **charged** (after any loyalty discount), then the response is `422 refund_exceeds_payment` and the balance does not change.
- **AC-4 Nothing left.** Given a payment that is already fully refunded, when a refund is requested without an amount, then the response is `422 already_fully_refunded`.
- **AC-5 Replay.** Given a refund that succeeded, when the same key is sent again for the same transaction and amount (or no amount), then the response is `200` with the original `refund_id` and no second refund is created.
- **AC-6 Key reuse.** Given a key already used, when it is sent for a different transaction or a different amount, then the response is `409 idempotency_key_reuse`.
- **AC-7 Key required.** When the header is missing or longer than 64 characters, then the response is `400 idempotency_key_required`.
- **AC-8 Amount validation.** When `amount_cents` is present but not a positive integer (zero, negative, fractional, text), then the response is `400 invalid_amount`.
- **AC-9 What can be refunded.** When the transaction is not a completed payment (a top-up, a failed payment or a refund), then the response is `422 not_refundable`. When it does not exist in this wallet, then `404 transaction_not_found`.
- **AC-10 Ownership.** When the caller does not own the wallet, then the existing wallet-route behavior applies (`401`, `403` or `404`) and nothing is refunded.
- **AC-11 Record and visibility.** Each refund is stored as its own transaction (`type = 'refund'`, `status = 'completed'`, `refund_of = <payment id>`), appears in `GET /wallets/:id/transactions`, and leaves the original payment row unchanged.
- **AC-12 Atomic.** The refund record and the balance credit happen together or not at all.

## 4. Edge cases
- Amount sent as a string (`"500"`) is invalid (AC-8).
- A refund larger than what is left on a discounted payment is rejected by the charged-amount cap (AC-3).
- On replay, `balance_cents` shows the current balance.

## 5. Out of scope
Refunds to an external card or bank, dispute or chargeback flows, approval workflows, notifications, currency conversion, concurrent-request stress testing beyond the single database transaction.

## 6. Open questions
None. (Decisions already taken: refunds are separate transaction rows; the cap is the amount charged.)
