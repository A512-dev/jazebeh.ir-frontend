# PR #28 review corrections (findings 4–6)

- Report refresh restarts from page one, clears accumulated rows and pagination, and invalidates the selected-only cache. Search, capacity, sort, page size, and selected-only mode are preserved. Fresh pagination cannot retain rows or metrics from older pages, including when the result set shrinks.
- The Sidebar test now asserts that the stored legacy `level` draft remains intact after navigation. Migration belongs to the campaign provider, which this test mocks; production navigation behavior is unchanged.
- Report capacity filters accept only nonnegative safe integers, with matching input bounds and localized validation guidance. Negative, fractional, and unsafe values do not update the API query; zero, the safe maximum, and clearing remain supported.

Regression tests cover refresh from later pages, selected-only cache invalidation, retained filters, continued pagination, invalid capacity suppression, and recovery to valid filters.

Verification: all 347 frontend tests passed across 56 suites. TypeScript, changed-file ESLint, Prettier, and git diff --check passed. Existing edits and earlier corrections were preserved; no backend changes were required for these three findings.
