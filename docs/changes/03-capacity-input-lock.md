
## Keep capacity starts alive across campaign steps

CampaignCreationPage keeps the existing segment request owner mounted while a start is outstanding, even when the next step is visible. This avoids moving or duplicating the capacity API sequence. After acknowledgement, Back restores the stored calculation and checks its status. An ambiguous start response waits for the existing status lookup. Transient polling failures back off while retaining known active state.

All 21 exact-capacity tests passed.

## Lock tags and score classes during capacity calculation

The segment step derives one selection lock from the pending start and stored active status. Row toggles, automatic selection, clearing and score-class checkboxes respect the lock. Test-phase sort controls also pause because they modify the selection order. Search, pagination and wizard navigation stay available. A running automatic selection blocks starting capacity until its server mutation finishes.

All 39 capacity, score configuration and tag table tests passed. TypeScript passed.
