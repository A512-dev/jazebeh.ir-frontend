
## Require confirmation before approving a Satrap campaign

Approve now opens ActionModal for the chosen campaign. Only the dialog submit action calls the approval API. A synchronous in-flight guard prevents duplicate requests and the audit comment stays «تایید شد».

All three existing action-modal tests passed.

## Adapt Satrap campaign filters and rows for phones

Below the medium breakpoint each row shows a compact campaign card with its status, customer, channel, schedule and permitted actions. Both layouts share the original pagination sentinel, empty, error and loading rows. Filter items can shrink and action buttons wrap.

TypeScript passed. Physical phone testing remains outstanding.
