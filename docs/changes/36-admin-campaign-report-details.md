# 36 — Add report details to the admin campaign modal

The admin campaign modal retains its existing fields and review while adding the customer report's campaign, send, audience, channel, content, budget, performance, and smart-targeting tag details. The tags table supports the same filters and selected-tag summary as the customer report. The modal is wider to accommodate the table on large screens and keeps it scrollable on smaller screens.

The modal fetches fresh campaign details and uses numeric campaign IDs with the dedicated admin bundle, action-metrics, smart-targeting tags, export, and click-report endpoints. Review and media previews continue to use their existing admin endpoints. The report download remains available when tracking results are excluded from campaign reads; unavailable downloads show an error. Delivered cost uses the existing report estimate. Live access requires the relevant deployed admin permissions.
