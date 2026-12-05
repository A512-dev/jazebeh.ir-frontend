# Merge Amir's dev changes into local dev

- The admin campaign filters and Apply button share one stacking context.
- Campaign reports use the incoming responsive layout and cell labels. The main list keeps Target Audience removed, matching local dev.
- Admin customer shares keeps the incoming removal of the date filter. Requests to the shares endpoint send only `page` and `page_size`.
- The merge also brings in the campaign capacity recovery changes, the reports filter layout, and centered admin line number table headings.
