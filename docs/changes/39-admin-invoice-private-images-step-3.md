# 39 — Admin invoice private images (Step 3)

## Completed

- Added authenticated binary PNG requests for the admin invoice logo and stamp at the private `/admin/payments/invoice-assets/{asset}` endpoint. Requests use the admin bearer token in the header, `cache: 'no-store'`, and abort support.
- Loaded both images as blob URLs in the admin HTML invoice editor and saved-invoice view, with loading and error feedback.
- Kept the saved invoice visible and printable without images when retrieval fails; the editor remains usable and reports the image error.
- Made standalone invoice printing wait until its images load. Blob URLs transfer to the print-window lifecycle and are released when images settle, the window closes, or the popup is blocked.
- Added API, asset lifecycle, editor feedback, and print-image lifecycle coverage.

## Checks

- Focused admin transaction, private image API, asset lifecycle, saved invoice, and standalone print tests — passed (6 suites, 36 tests). Admin Transactions integration — passed (17 tests).
- `npm run type-check` — passed.
- ESLint on the changed admin image and print components — passed.
- Prettier check on the changed Step 3 files and `git diff --check` — passed.
- Graphify refreshed after the source changes.

## Commit

- Pending user confirmation after Step 3 review.
