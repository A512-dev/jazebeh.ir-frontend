
## Read campaign picker options in pages of ten

The creation picker has its own paginated hook because reports also use the original bundle list. Pages append in server order. A saved selection outside page one resolves by ID.

The 23-bundle hook test passed, including a failed page, retry, overlapping requests and the final page.

## Load more campaigns at the bottom of the picker

BundleInfoCard opens a bounded list of focusable options. Its own scroll event fetches the next page. The current selection, phase selector and saved job hydration keep their existing callbacks. Escape returns focus to the trigger; failed pages can be retried inline.

TypeScript passed. The hook regression covers request counts and retry.
