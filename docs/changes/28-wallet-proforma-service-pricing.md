# 28 — Wallet proforma service pricing

## Changes

- Added the proforma service item fields to the frontend response type and rendered them in the wallet proforma table, matching the admin invoice item columns.
- Used the returned line total and discount for the total, discount and final columns, with the proforma amount as a fallback.
- Matched the Persian unit label to the admin invoice («عدد») and kept currency formatting consistent.
- Added fixed column sizing to the admin invoice table using the same item-column proportions as the proforma, reserving space for the admin-only remove column.
