# 34 — Load report selected tags through the paged bundle tag API

- Replace the report modal's separate selection request and its manual pagination with one infinite-scroll table driven by `listBundleSmartTargetingTags`, so rows, read-only selection checkmarks and the selection totals all come from the same campaign-scoped request (`selected_campaign_uuid`, `used_in_campaign=true`, page size 20).
- Count available tags from `pagination.total` (falling back to `total_items`) and selection totals from the response `summary`; the modal renders the fallback value when no summary is reported instead of inferring counts from loaded rows.
- Guard page loads with a request sequence and `AbortController`, debounce search/capacity by 300 ms, keep later-page failures inline with a retry that preserves loaded rows, and refresh from page one while keeping the active filters.
- Cover the behaviour with 16 focused tests: campaign scope and rate rendering, summary reporting and reset, available-count precedence, sentinel append without duplicates, later-page failure and retry, initial retry with an unavailable selection, underfill chaining, debounced filters and sorting, refresh with retained filters, capacity validation, empty states, missing bundle/campaign/token, Persian labels, modal totals and the single-request contract.

Verification: 16/16 focused tests and the full suite (462 tests across 68 suites) passed; `tsc --noEmit`, changed-file ESLint and Prettier checks are clean with no React act warnings. Graphify refreshed.
