# 34. Invoice preview alignment

- Show each structured invoice item's total before discount by adding its saved final amount and discount, with the same rial conversion used for other invoice amounts. Missing final amounts remain blank, and unsafe amounts are shown as unavailable.
- Open saved admin invoices in the same read-only modal and document used by customers, including the standalone invoice action. Invoice creation and draft conflict handling remain in the admin editor.

Validation: the invoice document and preview tests, saved-invoice admin tests, and TypeScript check pass. The full admin transactions test file has eight failures in creation/draft tests that expect an empty default description or an editable final amount; those expectations do not match the current editor.
