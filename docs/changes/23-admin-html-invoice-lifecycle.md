# Admin HTML invoice lifecycle

## Changes

- Connected the desktop and mobile invoice actions to UUID keyed structured-invoice lookups, with a four-request concurrency limit and explicit loading, missing, saved, and failed states. Only `TRANSACTION_INVOICE_NOT_FOUND` enables creation.
- Added typed create, retrieve, and structured-delete service calls, snake_case payload mapping, safe numeric validation, draft retention through failures, and saved read-only views populated from server data.
- Kept HTML drafts in memory by transaction UUID. Successful invoice attachment clears the competing draft; failed attachment retains it. Structured invoice deletion updates the association only after server success.
- Added conflict recovery that refreshes association data while preserving and visibly pausing the conflicting draft. Added image preview, PDF opening with download fallback, and download behavior for other uploaded formats.
- Removed editable custom notes and language from the structured invoice payload. Saved labels follow the current admin language while saved values remain unchanged.

## Verification

- Focused invoice and service suites: 4 suites, 23 tests passed.
- TypeScript check passed.
- ESLint and Prettier passed for the changed application files and CSP checker.
- Production build passed with one existing unused-import warning in `ReportDetailsModal.tsx`.
- `graphify update .` completed.

Repository-wide checks still report pre-existing issues outside these changes: lint errors in `DepositReceiptSection.test.tsx`, an unused import warning in `ReportDetailsModal.tsx`, and formatting warnings in `budgetTranslations.ts` and `wallet/utils/proforma.ts`. The wallet pro forma source was left untouched to preserve its document output.

## Backend and acceptance limitations

- The local backend source contains migration `0176` and the structured invoice create, retrieve, and delete routes. Availability in the target deployment could not be checked from this workspace.
- No uploaded-invoice detachment operation exists in the inspected backend source. File removal remains disabled and file-to-HTML replacement is blocked until the backend supplies and deploys the documented detachment contract. HTML-to-file replacement works after successful structured-invoice deletion.
- Browser-based desktop/mobile acceptance and console inspection were not available in this environment. Server-enforced invoice finalization remains outside this plan.
