# Missing guidance when exact capacity is required

When the server requires an exact capacity calculation but the current-status
lookup returns no calculation, the capacity card can show “not calculated”
without explaining that calculation is required to continue. The stale-result
warning only covers an existing invalid result and does not explain this case.
Restore explicit guidance for the server-required, no-result state in a future
change.
