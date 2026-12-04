## Recover exact capacity across budget edits, steps and polling errors

Exact audience capacity depends on the segment and its saved inputs, not on the
campaign budget. The capacity input key is derived with a zeroed budget, so
editing the budget on step three keeps a usable result and no longer forces a
recalculation. The budget step can then resume a saved execution campaign by
starting the exact-capacity calculation itself when the persisted inputs match
the current segment, and it waits for that asynchronous result before
requesting a cost. A pending calculation reported by a cost request is adopted
so the message count never reflects an audience that may still change.

Provenance is persisted in campaign state when the segment step advances, so a
result that arrives after leaving and returning to the segment step is still
certified against the inputs that produced it. The context key used for that
comparison ignores the budget.

Polling errors are no longer terminal. A transport failure does not prove that
the backend job stopped, so the persisted calculation and its lock are kept
while the UI shows the retry message and re-enables the action. Polling
continues and the pending spinner returns once a status lookup succeeds. The
poll interval is four seconds so completed results unlock the campaign and
budget sooner.

The exact-capacity, segment, budget, provider and wizard suites cover budget
independence, cross-step provenance and polling recovery.
