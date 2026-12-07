# 20 — Admin HTML invoice editor, Milestone 1

## Changes

- Expanded the Satrap/Sardis HTML invoice editor to support multiple editable service rows.
- Removed seller and buyer economic-code fields per the confirmed invoice requirements.
- Updated calculations to match the backend contract: line totals are entered manually, service subtotal sums line totals, tax defaults to 10% rounded half away from zero, and payable adds subtotal, tax, and charges.
- Kept monetary input as strings while editing and used integer arithmetic for whole-toman calculations. Persian and Arabic digits are accepted.
- Added explicit validation for decimal quantities and safe-integer monetary bounds, including calculated totals. Invalid and out-of-range values are marked in the editor instead of being silently rounded or displayed as supported.
- Added manual overrides for subtotal, tax, and payable, with a control to restore calculated values.
- Initialized dates in Jalali `YYYY-MM-DD` using the Tehran timezone and labeled all amounts as toman.
- Kept draft state by transaction UUID and covered close/reopen and pagination behavior in component tests.
- Removed editable custom notes from the draft and document. Document labels continue to follow the current admin language while entered draft content remains unchanged.
- Confirmed desktop and mobile transaction rows expose the HTML invoice action. Submission remains disabled for this milestone.

## Backend contract review

Swagger provides create, get, update, and delete operations for transaction invoices. The contract persists effective monetary values but does not store boolean override metadata. This is sufficient for read-only saved documents; draft override choices remain in memory.

The current contract has no separate preview operation, does not define fields for invoice language or notes, and does not expose HTML invoice status in transaction-list items. Notes and language therefore remain draft-only, and list metadata or per-transaction lookup is needed for saved-invoice lifecycle controls. Economic-code fields were removed from the UI as requested.

## Verification

- `npm run type-check`
- Focused transaction and invoice lifecycle tests: 11 passed.
- `npx prettier --check` for the changed editor, translations, tests, stylesheet, and change note.

Live invoice submission remains disabled at this milestone. No backend or Swagger files were changed.
