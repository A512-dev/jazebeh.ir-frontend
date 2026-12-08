# 32 — Wallet structured invoices

## Batch 1 — Customer API support

### Completed

- Added the optional `transaction_invoice_id` field to `TransactionHistoryItem` for structured invoice availability in history responses.
- Added the customer-facing `TransactionInvoice` alias over the existing admin invoice response shape.
- Added `getTransactionInvoice`, which fetches by encoded transaction UUID from the customer endpoint, uses `GET` with `cache: 'no-store'`, and forwards an optional abort signal.
- Kept the shared `ApiResponse` shape unchanged. Invoice failure handling will use the existing normalized error codes, and 401 continues through the existing unauthorized handler.
- Added focused tests for authenticated customer endpoint usage, UUID encoding, response envelope data, uncached requests, backend error preservation, and 401 handling.

### Checks

- `CI=true npm test -- --watchAll=false --runInBand src/services/api.test.ts` — passed (28 tests).
- `npm run type-check` — passed.
- Prettier check — passed for the changed TypeScript files.
- Graphify refreshed after the source changes.
- `git diff --check` — passed.

### Outstanding

- Batches 2–5 remain unstarted: read-only document component, preview lifecycle and printing, wallet history integration, and final integration review.
