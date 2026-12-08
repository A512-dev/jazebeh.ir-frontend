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

### Commit

- `45279e5` — Step 2 Batch 2: Add read-only wallet invoice document.

## Batch 3 — Preview lifecycle and printing

### Completed

- Added `useTransactionInvoicePreview` with the requested closed, loading, ready, and error states, plus open, close, and retry actions.
- Each open fetches the selected transaction UUID with a fresh uncached request. Duplicate pending opens are ignored; switching transactions and closing abort active requests; generation checks discard stale responses; unmount and token changes clear the preview and cancel work.
- Used existing normalized error codes because the shared API response does not expose HTTP status: unauthorized closes, forbidden displays denied access, invoice-not-found errors display unavailable and refresh history, and other failures offer Retry.
- Added `TransactionInvoicePreview` with `SatrapDialog`, loading and error feedback, persistent Close actions, and a ready state that opens a standalone document through `openInvoiceDocument`. The standalone print label and blocked-popup feedback are localized.
- Added hook and dialog tests for fresh values after reopening, duplicate opens, transaction switching, close and unmount cancellation, retry, authentication changes, unavailable and unauthorized errors, modal actions, and print-button routing.

### Checks

- Focused preview, document, and invoice-document utility tests — passed (15 tests).
- `npm run type-check` — passed.
- ESLint, Prettier, and `git diff --check` — passed.
- Graphify refreshed after the Batch 3 source changes.

### Commit

- `452343e` — Step 3 Batch 3: Add invoice preview lifecycle.

## Batch 4 — Action routing and stale-history recovery

### Completed

- Extended history invoice actions to `download`, `view`, `notify`, and `disabled` in the required priority order. File download takes priority; structured invoice rows use the document icon and localized title/accessible label.
- Structured invoice actions pass `row.source.uuid` to the preview, never `transaction_invoice_id`. Credit top-ups, agency shares, and refunds retain their dash display.
- Guarded issuance against either invoice field and duplicate pending submissions. Existing success and cooldown feedback remain; conflict codes (`CONFLICT_ERROR`, `INVOICE_ALREADY_ASSIGNED`, and `TRANSACTION_INVOICE_CONFLICT`) show the conflict message and refresh history.
- Passed current-page refresh and preview actions from `WalletPage`. `useWalletHistory` reuses page fetching and queues one follow-up page request when refresh is requested during an active fetch.
- Mounted `TransactionInvoicePreview` in the wallet page flow. History refreshes replace row data so the next invoice action reflects changed ownership.
- Added history tests for all invoice states, UUID routing, file download, non-cash rows, issuance guards and duplicate clicks, cooldown and conflict feedback, action updates after refreshed data, plus current-page and queued refresh tests and WalletPage preview mounting.

### Checks

- Focused history, refresh, wallet page, and preview tests — passed (28 tests).
- `npm run type-check` — passed.
- ESLint, Prettier, and `git diff --check` — passed.
- Graphify refreshed after the Batch 4 source changes.

### Outstanding

- Manual browser validation remains: desktop and mobile layouts in Persian and English, dialog close and keyboard focus, wide item-table scrolling, standalone new-tab rendering, browser Print / Save as PDF, and page continuation for long invoices.
- Existing admin invoice and wallet proforma smoke checks still need a browser environment.

## Batch 5 — Integration tests and final review

### Completed

- Confirmed the history integration coverage exercises all four invoice states, transaction UUID routing, file download, issuance guards and duplicate clicks, cooldown feedback, conflict refresh, current-page refresh, and queued refresh during an active history fetch.
- Confirmed preview lifecycle coverage for changed saved values after reopening, closing during a request, switching transactions, retry, and authentication changes. Document tests cover complete and incomplete saved invoices; the existing standalone invoice document utility tests are included in the focused run.
- Fixed the `onRefresh` Jest mock typings so the history integration tests satisfy the component's `void | Promise<void>` callback contract.
- Refreshed Graphify and reviewed the final source diff. The only pending source change is that test typing fix; no unrelated changes were found.

### Checks

- Focused customer API, history, refresh, preview, document, print utility, translations, and wallet page suite — passed (9 suites, 63 tests).
- `npm run type-check` — passed.
- ESLint on changed application and test files — passed. Including the unchanged `openInvoiceDocument.test.ts` in the ESLint command reports its existing `jest/no-conditional-expect` at line 70; the utility test itself passes in the focused test run.
- Prettier check and `git diff --check` — passed.
- `graphify update .` — completed; no graph topology changes were detected.

### Outstanding

- Browser-only layout, dialog focus, new-tab, print/PDF, long-document pagination, and admin/proforma smoke checks listed above require a browser preview environment.
- Changes remain uncommitted pending confirmation for Batch 5.
