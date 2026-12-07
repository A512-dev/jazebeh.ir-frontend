# Admin transaction invoice list and file removal

- Added `transaction_invoice_id` to the admin transaction list type and switched structured invoice presence to that reference.
- Removed per-row structured invoice lookups on page load. Opening a saved invoice still loads its details by transaction UUID and displays its backend-assigned invoice number in the read-only editor.
- Update `transaction_invoice_id` locally after structured invoice creation and deletion so row actions, including the HTML invoice delete button, update immediately.
- Added legacy association conflict handling for rows with both invoice references or a malformed uploaded file UUID. Invoice removal and replacement are suppressed for those rows.
- Added an uploaded-invoice detach confirmation. DELETE uses only the transaction UUID in `/admin/payments/transactions/{transaction_uuid}/invoice`, with no request body. Both `detached: true` and `detached: false` refresh the list and count as success.
- Handles invalid transaction UUID, missing transaction, active structured invoice, and invalid stored association responses. Conflicts and failures refresh the list and require a new confirmation.
- Added English and Persian status, confirmation, and failure messages.

The backend detach route must be deployed before the frontend can use it. The route requires `payment:invoice_attach` and sends the admin bearer token.

The frontend auth context has no permission claims to gate individual controls. The backend must enforce `payment:invoice_attach` for attach, detail, and removal operations.
