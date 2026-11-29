
## Require confirmation before approving a Satrap campaign

Approve now opens ActionModal for the chosen campaign. Only the dialog submit action calls the approval API. A synchronous in-flight guard prevents duplicate requests and the audit comment stays «تایید شد».

All three existing action-modal tests passed.
