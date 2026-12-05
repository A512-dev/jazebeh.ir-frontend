
## Keep capacity starts alive across campaign steps

CampaignCreationPage keeps the existing segment request owner mounted while a start is outstanding, even when the next step is visible. This avoids moving or duplicating the capacity API sequence. After acknowledgement, Back restores the stored calculation and checks its status. An ambiguous start response waits for the existing status lookup. Transient polling failures back off while retaining known active state.

Budget edits no longer invalidate exact capacity. Capacity inputs exclude the total budget, which only affects the reservation and cost, so a usable result survives the change while continuing still saves the edited budget. Every capacity start saves the current segment inputs, including sender but not budget. Results carry the context of those inputs; unsaved changes and responses for earlier inputs cannot certify a calculation for the current campaign. Provider invalidations also clear the mounted capacity display.

Restored Standard/Excel calculations stop automatic polling on permanent access errors. The error offers Retry and Reset outside the locked form. Retry checks the existing job again; Reset discards the local draft without assuming that the server job was cancelled. Temporary lookup failures continue to back off while retaining the active lock.

All 21 exact-capacity tests passed.

## Lock the segment step during capacity calculation

The segment step derives a lock from a pending start or the stored active calculation status. A single disabled fieldset applies that lock to the entire segment form, including bundle, phase, platform, line number, title, targeting mode, tags, score classes, sample size, search, pagination and reset. Separate calculation-lock props and guards on tag and score-class controls have been removed. Wizard navigation remains outside the fieldset and stays available. The fields unlock when the pending start resolves without an active calculation or when the stored calculation reaches a terminal status, such as completed, failed or expired. A network timeout alone does not establish that a server-side calculation stopped.

Saved capacity inputs are stored in campaign state independently of completed results. Returning to an active calculation or reloading the draft retains their provenance. Input changes invalidate that provenance while preserving a known running job's status and lock until the server reports a terminal status. A timed-out start followed by a `calculating` lookup remains active even if old local dirty flags have not yet cleared.

While automatic selection is running, segment edits and wizard navigation are disabled. The page retains the mutation owner until the request settles. Successful replies and authoritative rejections release the guard. Transport failures, server errors and interrupted requests retain an uncertain state across navigation and reloads. Because the selection API exposes no operation-status token, a read cannot establish that a delayed mutation has finished; Reset outside the locked form abandons the draft safely rather than allowing another save to race it. Capacity starts remain blocked during automatic selection. The tag-table, provider and wizard regressions cover this lifecycle.

The segment test covers locking during a pending start and an active calculation, and unlocking on expiry. The segment, exact-capacity, score configuration and tag-table suites passed (41 tests), and TypeScript passed.
