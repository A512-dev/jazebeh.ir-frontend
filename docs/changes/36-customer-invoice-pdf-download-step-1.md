# 36 — Customer invoice PDF download (Step 1)

## Completed

- Replaced the customer transaction invoice JSON request with a binary PDF download from the same UUID endpoint.
- Kept bearer authentication, abort support, and `cache: 'no-store'` through the existing binary request helper.
- Kept the binary helper's existing normalized error-code behavior, including the existing unauthorized callback.
- Require `application/pdf` and a `%PDF-` file signature for successful responses.
- Use the attachment filename when safe and fall back to a sanitized UUID-based PDF filename.
- Left admin invoice API methods and types unchanged.
- Added focused API tests for authenticated PDF download, filename fallback, invalid successful content, backend error codes, and 401 handling.

## Checks

- `CI=true npm test -- --watchAll=false --runInBand src/services/api.test.ts` — passed (30 tests).
- Full type-check awaits Step 2, which replaces the existing JSON preview consumer with the PDF download flow.
- Prettier check — passed for the changed TypeScript and Markdown files.
- `git diff --check` — passed.
- Graphify refreshed after the source changes.

## Commit

- Pending user confirmation after Step 1 review.
