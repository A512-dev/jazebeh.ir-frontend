# 33 — Standalone invoice amount visibility

- Fixed standalone admin and wallet invoices hiding monetary values along with their currency labels.
- Kept the first value visible, including an unavailable value without a currency label, while hiding the repeated currency label.
- Added a regression check for copied input values and read-only invoice values.
- Verified with the focused invoice document test suite and refreshed Graphify.
