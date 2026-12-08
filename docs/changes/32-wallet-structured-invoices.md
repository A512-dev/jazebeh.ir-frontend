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

### Commit

- `2819120` — Add customer structured invoice API.

## Batch 2 — Saved invoice document component

### Completed

- Added `TransactionInvoiceDocument`, a read-only renderer that imports the admin invoice styles and uses the existing document structure, logo, stamp, and table columns without importing the admin editor or its calculation and draft helpers.
- Added English and Persian `invoicePreview` copy for invoice fields and labels, dialog actions, loading and error states, retry, unavailable values, and blocked pop-ups.
- Rendered only saved invoice values: tomans convert to rials with `BigInt`, unsafe integers display the localized unavailable label, quantities and Jalali dates remain unchanged, item rows sort on a copied array, and the gross-total column remains blank.
- Kept incomplete documents printable and omitted seller, buyer, payment, summary, and item sections when their saved fields are empty. Numeric zero remains present; text content renders as escaped React text.
- Added complete and incomplete document fixtures, including sorting, inconsistent saved totals, exact large-value conversion, zero, RTL, unsafe amounts, blank gross total, and safe customer text rendering.

### Checks

- `CI=true npm test -- --watchAll=false --runInBand src/pages/wallet/components/TransactionInvoiceDocument.test.tsx src/pages/wallet/translations.test.ts` — passed (4 tests).
- `npm run type-check` — passed.
- ESLint on the Batch 2 component, test, and translations — passed.
- Prettier check and `git diff --check` — passed.
- Graphify refreshed after the Batch 2 source changes.

### Outstanding

- Batches 3–5 remain unstarted: preview lifecycle and printing, wallet history integration, and final integration review.
