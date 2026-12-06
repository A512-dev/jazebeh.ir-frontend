# 21 — Admin invoice backend alignment plan

## Review scope

Reviewed the local backend implementation on 2026-12-06 at commit `d7b28e50` and the current frontend working tree. This note revises the proposed implementation plan; it does not implement integration or change either application's source code. Source inspection confirms local capabilities, not deployment availability.

Existing uncommitted editor, stylesheet, translations, and component-test changes are described in `20-admin-html-invoice-editor-milestone-1.md` and were preserved. Verification recorded there belongs to that work; this review did not rerun application tests.

## Confirmed backend contract

All paths below include the backend's `/api/v1` prefix. Use the existing service client's base URL conventions to avoid duplicating that prefix.

| Operation | Method and path | Behavior |
| --- | --- | --- |
| Create | POST `/api/v1/admin/payments/transaction-invoices` | Body contains `transaction_uuid` and mutable content; returns the saved structured invoice and assigned number with HTTP 201. |
| Read | GET `/api/v1/admin/payments/transaction-invoices/{transaction_uuid}` | Returns the active structured invoice; missing transaction and missing invoice have distinct 404 codes. |
| Update | PUT `/api/v1/admin/payments/transaction-invoices/{transaction_uuid}` | Content remains editable; invoice number and transaction association are immutable. |
| Delete | DELETE `/api/v1/admin/payments/transaction-invoices/{transaction_uuid}` | Soft-deletes the structured invoice and permits a replacement invoice or external file link. |
| Attach file | POST `/api/v1/admin/payments/transactions/invoice` | Existing multimedia UUID attachment; conflicts with an active structured invoice. |

The four structured-invoice routes require admin authentication and `payment:invoice_attach`. No structured-invoice preview endpoint, finalization endpoint, or external invoice detachment endpoint was found.

The response is structured data, not an HTML file or immutable rendered document. The frontend supplies the layout, labels, font, logo, and stamp.

### Data and calculations

- Seller, buyer, invoice date, bank details, charges, subtotal, tax, payable, and ordered items are supported. Economic numbers are intentionally excluded.
- Map draft `date` to `invoice_date`, `accountName` to `account_holder`, `subtotal` to `service_subtotal`, and `payable` to `payable_total`. Item mappings include `serviceDescription` to `description`, `serviceUnit` to `unit`, `discount` to `discount_amount`, and `lineTotal` to `line_total`.
- Invoice dates use Jalali `YYYY-MM-DD`. Backend validation checks format, not calendar validity. Creation defaults an omitted date to today in Tehran.
- Quantities are decimal strings. Monetary fields are signed 64-bit integer JSON numbers in whole tomans. Identifiers remain strings. Preserve omission, explicit null, zero, and empty strings as separate states.
- Line totals are entered manually. Quantity, unit price, and discount do not cause backend line-total calculations. Do not subtract discounts a second time from entered line totals. A derived gross display is presentation only and has no separate persistence field.
- Automatic service subtotal is the sum of all entered line totals, provided the item list is nonempty and every line total is present.
- Default tax is 10% of subtotal, rounded to whole tomans with halves away from zero. Payable is subtotal plus tax plus charges when all three inputs exist.
- Explicit subtotal, tax, or payable values, including zero or null, take precedence in that request. Missing charges do not automatically mean zero.
- Creation initially defaults omitted payable to the transaction amount; complete automatic inputs replace that fallback. To honor the requirement against silent transaction-amount fallback, send an explicit effective payable, including null for an intentionally incomplete value, and reflect the response. The UI may instead require a complete payable before creation, but that is stricter than the API.
- Omitted update fields are preserved except for dependent totals that recalculate when their dependencies change. Supplied `items` replaces the entire list in array order; null or an empty array removes items. Omitted items preserves existing rows.
- Override booleans are not persisted. A later dependency-changing update can replace a previously explicit total unless it is supplied again. Never infer override intent by comparing saved numbers with calculated values.
- There are no request, response, or model fields for language or notes. Do not send them and imply persistence.

### Association and deletion

`customer_invoice_uuid` identifies an external file link only. The transaction-list response has no structured-invoice presence, ID, or invoice-number field. Refreshing that list alone cannot establish the structured-invoice state.

Add an invoice lookup cache keyed by transaction UUID. Resolve active structured invoices for visible rows, with bounded concurrency if fetching per row. Keep lookup pending/error distinct from confirmed absence. Only `TRANSACTION_INVOICE_NOT_FOUND` establishes absence; transaction-not-found, authorization failures, network failures, and server errors do not. Resolve association before offering either creation method. Recheck after a mutation conflict and after deletion.

Backend transaction locks and the active-invoice uniqueness constraint enforce exclusivity. Frontend checks improve the interface but cannot replace handling HTTP 409.

Deleting a structured invoice does not detach an uploaded file. Deleting a multimedia asset would not remove `customer_invoice_uuid` from transaction metadata. Keep uploaded-file deletion unavailable with an explanation until a dedicated detachment operation exists. Do not use deposit-receipt file deletion as a substitute.

## Revised product behavior

1. Keep the adjacent HTML Invoice column, mobile actions, wallet-style scoped React document, external stylesheet, and toman labels.
2. Allow editing all supported invoice content before creation; keep the invoice number backend-assigned. Use manual line totals and the confirmed automatic summary rules.
3. Keep subtotal, tax, and payable override controls in local drafts. Preserve draft values and override choices by transaction UUID through modal close and pagination, until page refresh.
4. Build new drafts locally from available customer data and template defaults. Do not block creation on a nonexistent preview endpoint, and do not treat the wallet pro forma preview as the transaction-invoice contract.
5. After successful creation, keep the modal open and display the returned invoice read-only. On reopening, load saved data without recalculation, date substitution, or template fallback values that conceal missing saved content.
6. Treat read-only reopening as frontend policy. The backend permits PUT updates and stores no finalized/locked status. Server-enforced immutability needs a separately authorized backend change if required.
7. For a backend-compatible frontend-only release, use the current admin language for rendering saved documents and omit editable notes from the submitted document. Retaining saved language or notes remains an explicit unmet requirement until backend persistence is added. Do not silently ship a notes editor whose contents disappear after submission.
8. Support uploaded-file viewing and structured-invoice viewing/deletion. Uploaded-file deletion remains unavailable. Consequently, recovery after deleting either format is only partially supported by the current backend.
9. Keep failed drafts intact. Clear them only after confirmed successful creation or an explicit local discard. A local unsent draft is not a backend invoice association; any policy blocking file upload while a draft exists must be deliberate.

These proposed scope adjustments do not establish approval to drop saved language, notes, server locking, or file deletion if they remain mandatory product requirements. Those requirements need a separate backend workstream; this frontend plan does not implement it.

## Milestones and review stops

Complete one milestone at a time. Report changes, checks, and limitations, then stop until the user explicitly asks to continue. Do not commit, push, or deploy without permission.

### Milestone 1 — Review baseline and align the document

- Re-establish the working-tree and validation baseline using the declared Node/npm toolchain; preserve current edits.
- Reuse the existing multiple-row editor, manual line totals, charges, Jalali date, 10% tax calculation, summary overrides, and UUID-keyed drafts. Verify rather than rebuild these features.
- Replace the original automatic quantity/price/discount line-total requirement and related acceptance tests with manual-total behavior.
- Implement or verify normalized Persian/Arabic digits, decimal quantity validation, integer money validation, and zero/null/empty distinctions.
- Define safe JSON integer handling. Do not convert arbitrary BigInt values to JavaScript Number without range checks; support the full backend range only with lossless serialization and response parsing.
- Resolve the submitted-document treatment of notes and language explicitly before enabling submission. Submission may remain temporarily disabled for this milestone, but not because the contract is unknown.
- Run TypeScript and focused component/calculation tests. Update the related change note now, not only at handoff.

STOP: Review appearance, field coverage, calculations, draft retention, and the unsupported product requirements.

### Milestone 2 — Typed services and live association discovery

- Add exact request/response types and service methods for create, get, and delete, respecting the API response envelope. PUT is available but is not required by a create-then-read-only interface.
- Preserve presence semantics in payload mapping. Keep UI language and override flags out of API payloads.
- Add UUID-keyed active-invoice lookup state, including unknown, loading, absent, saved, and error. Keep mutation state separate.
- Combine GET results with `customer_invoice_uuid` to derive file/structured/none association in desktop and mobile actions.
- Build local drafts only after association is resolved; do not erase an existing draft when revalidating association.
- Mock exact API shapes, authorization errors, the two 404 meanings, and both structured-create and external-attach conflicts.
- Confirm target deployment contains migration 0176 and the routes before live acceptance; local source alone is insufficient evidence.

STOP: Review association behavior, pending/error states, and contract mapping.

### Milestone 3 — Live creation, saved viewing, and supported deletion

- Connect creation and render the server-returned invoice and assigned number. Preserve draft edits on failures; prevent repeated in-flight requests.
- Keep the modal open read-only after success. Reopening and page refresh retrieve structured data through GET and render exact persisted content without recomputation.
- Connect structured-invoice delete confirmation. Change association only after success; invalidate/re-fetch invoice lookup and refresh relevant transaction state.
- Reuse authenticated multimedia upload, attachment, and retrieval. View images in a modal, PDFs in a tab with download fallback, and download unsupported formats. Never execute uploaded HTML.
- Keep external-file detachment disabled because no supporting endpoint exists.
- Test round trips, manual effective totals, explicit nulls and zeros, incomplete inputs, 400/401/403/404/409 handling, deletion failure, and recreation with a newly assigned number.

STOP: Review real creation, saved read-only viewing, exclusivity, and structured-invoice deletion. Report the saved language/notes, server locking, and external-file deletion limitations.

### Milestone 4 — Verification and handoff

- Run relevant Jest suites, TypeScript, lint/format checks, production build, CSP checks, and desktop/mobile acceptance using the declared toolchain.
- Verify positive and negative half-rounding, decimal quantities, missing charges, overflow/safe-integer boundaries, reordered/deleted items, and authenticated media behavior.
- Preserve existing wallet preview, filtering, pagination, customer details, and external-file attachment behavior.
- Reproduce the previously reported pro forma CSP failure against the current baseline before changing it; fix any confirmed relevant failure without weakening CSP.
- Update change notes throughout implementation. For new notes, recheck the next available numeric prefix in both filename and title.
- Run `graphify update .` after source changes; review the final diff and distinguish pre-existing failures from regressions.
- Report unsupported requirements as outstanding unless product scope has explicitly changed. Do not claim complete original-plan acceptance while those requirements remain.

STOP: Final acceptance. No commit, push, or deployment without permission.

## Source references

Backend paths are relative to `/home/user/jazebehBackend`:

- `app/router/routes.go:495`: routes and admin middleware.
- `app/dto/transaction_invoice_dto.go:35`: editable fields, optionals, and response shape.
- `business_flow/transaction_invoice_calculation_flow.go:12`: defaults, manual totals, recalculation, and rounding.
- `business_flow/transaction_invoice_flow.go:111`: exclusivity checks, retrieval, updates, and deletion.
- `app/dto/payment_dto.go:125`: transaction-list metadata.
- `app/handlers/payment_admin_handler.go:685`: endpoint behavior and error mapping.
- `migrations/0176_create_transaction_invoices.sql`: persistence, sequence, ordered items, and active-invoice uniqueness.
- `docs/changes/03.2-transaction-invoice-part-3.md`: recorded manual-line-total and tax decisions.

Frontend references:

- `src/pages/adminPayments/components/AdminHtmlInvoiceEditor.tsx`: current manual line totals, summary overrides, local notes/language, and disabled submission.
- `src/pages/adminPayments/components/AdminTransactionsSection.tsx`: UUID-keyed drafts, hardcoded `hasHtml: false`, and disabled deletion.
- `src/pages/adminPayments/api.ts`: existing file upload, attachment, and retrieval wrappers; structured-invoice methods are absent.

## Review validation

Used Graphify queries before source navigation and verified findings directly in backend and frontend source, migrations, and backend change notes. Added this documentation only. No application tests were run for this review; no code changes, commit, push, or deployment were performed.
