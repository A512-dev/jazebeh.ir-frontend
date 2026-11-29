
## Keep capacity starts alive across campaign steps

CampaignCreationPage keeps the existing segment request owner mounted while a start is outstanding, even when the next step is visible. This avoids moving or duplicating the capacity API sequence. After acknowledgement, Back restores the stored calculation and checks its status. An ambiguous start response waits for the existing status lookup. Transient polling failures back off while retaining known active state.

All 21 exact-capacity tests passed.

## Lock the segment step during capacity calculation

The segment step derives a lock from a pending start or the stored active calculation status. A single disabled fieldset applies that lock to the entire segment form, including bundle, phase, platform, line number, title, targeting mode, tags, score classes, sample size, search, pagination and reset. Separate calculation-lock props and guards on tag and score-class controls have been removed. Wizard navigation remains outside the fieldset and stays available. The fields unlock when the pending start resolves without an active calculation or when the stored calculation reaches a terminal status, such as completed, failed or expired. A network timeout alone does not establish that a server-side calculation stopped.

While the segment remains mounted, a running automatic selection blocks starting capacity. Navigating away during automatic selection unmounts the table, aborts the client request and clears that guard; the server may still complete the mutation. The tag table characterization test documents this potential race; it does not resolve it or prove backend behavior.

The segment test covers locking during a pending start and an active calculation, and unlocking on expiry. The segment, exact-capacity, score configuration and tag-table suites passed (41 tests), and TypeScript passed.
