# 27 — Admin invoice seller defaults

## Changes

- Prefilled the editable account holder with the company name in the editor language.

- Prefilled invoice item descriptions and units according to the editor language, and displayed saved `unit` values as «عدد» in Persian.
- Prefilled the first item final amount from the transaction amount and recalculated its quantity whenever its final amount or unit price changes, to six decimal places.
- Matched the calculated item total's appearance and width to the other fields in its row.
- Made the item total editable and calculate the final amount as total minus discount; the final amount is used for quantity and subtotal calculations.
- Widened the final amount column, kept its value on one line, and moved the remove action into that cell to eliminate the extra column.

- Prefilled the admin HTML invoice editor's seller name, national ID, registration number, postal code, website, address, bank name, and IBAN from the shared wallet proforma defaults.
- Selected Persian or English company name, address, and bank name according to the admin editor language.
- Kept all values in the editable draft so admins can change them before submitting. Existing drafts and saved invoices continue to use their own values.
