# 38 — Customer structured invoice PDF download (Step 2)

## Completed

- Replaced the Wallet history structured-invoice preview action with a PDF download by transaction UUID.
- Added per-row loading feedback and duplicate-request protection. Pending structured invoice requests cancel on unmount or customer-token changes.
- Preserved forbidden and unavailable feedback, retry by clicking again, history refresh after unavailable responses, uploaded-file downloads, and invoice issuance.
- Removed the customer preview hook and its tests. Moved the saved-invoice document and preview used by Admin Transactions into admin-specific components.
- Removed obsolete Wallet preview action copy while retaining the saved admin preview translations.

## Checks

- Focused Wallet, WalletPage, admin saved-invoice, and customer API tests — passed (5 suites, 56 tests).
- `npm run type-check` — passed.
- Prettier check, ESLint on changed application components, and `git diff --check` — passed.
- Graphify refreshed after the source changes.

## Commit

- Pending user confirmation after Step 2 review.
