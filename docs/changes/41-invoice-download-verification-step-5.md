# 41 — Invoice download verification (Step 5)

## Automated checks

- Focused customer and admin invoice tests — passed: 9 suites, 69 tests. Coverage includes PDF response handling, attachment naming, uploaded-file downloads, duplicate-click prevention, loading and retry feedback, forbidden and unavailable responses, request cancellation, issuance behavior, authenticated image retrieval, print-image lifecycle, and the customer pro forma without embedded images.
- `npm run type-check` — passed.
- ESLint reported no source-file errors, but found five test-file style violations: four `waitFor`/`getByRole` patterns in `HistoryTable.test.tsx` and one conditional `expect` in `openInvoiceDocument.test.ts`.
- Prettier check on the changed invoice TypeScript and TSX files — passed.
- `git diff --check` — passed.
- Graphify refreshed.

## Runtime checks

- Production `HEAD` requests to `https://jazebeh.ir/assets/invoice-logo.png` and `https://jazebeh.ir/assets/invoice-stamp.png` returned HTTP 404.
- The beta host did not complete TLS negotiation from this environment, so its old URLs could not be confirmed.
- Authenticated admin editing and standalone printing were not manually exercised in a browser session. Automated tests cover private asset requests and the print-image lifecycle.

## Commit

- Pending user confirmation after Step 5 review.
