# 34. Invoice preview alignment

- Show each structured invoice item's total before discount by adding its saved final amount and discount, with the same rial conversion used for other invoice amounts. Missing final amounts remain blank, and unsafe amounts are shown as unavailable.
- Open saved admin invoices in the same read-only modal and document used by customers, including the standalone invoice action. Invoice creation and draft conflict handling remain in the admin editor.

Validation: the full admin transactions suite passes after updating stale assertions to match the current editor labels, rial values, default description, and read-only saved invoice preview. Invoice document, preview, standalone print utility tests, and TypeScript check pass.
