# Keep the selected-report refresh test small

The full-suite run exposed a timing-sensitive DOM query in the selected-only refresh test. Use eleven selected tags and a ten-row page instead of twenty-five tags and a twenty-row page; return a single row for the unfiltered setup. This still exercises a later selected page, server-side pagination, refresh after results shrink to one row, retained selected-only mode, fresh metrics, and removal of stale rows. Production code is unchanged.

Validation uses the committed frontend tree plus this test-only change, excluding the unrelated staged report demographics edit.

All 387 frontend tests passed across 57 suites after this fixture adjustment. TypeScript, changed-file ESLint, and diff checks passed.
