## Fixed decisions
Follow the supplied Luna implementation handoff. No later user changes.

## Checklist
- [x] Foundation: responsive content and header (implemented; TypeScript verified; visual check pending)
- [x] Foundation: expandable rows and dialogs (implemented; automated behavior tests and TypeScript verified; visual dialog checks pending)
- [x] Login (implemented; TypeScript verified; keyboard and visual checks pending)
- [x] Sardis home (implemented; TypeScript verified; visual check pending)
- [x] Campaigns (implemented; TypeScript and focused tests verified; date/time picker visual check pending)
- [ ] Customers: main page
- [ ] Customers: nested dialogs and tables
- [ ] Line numbers: rows and editing
- [ ] Line numbers: touch ordering and create dialog
- [ ] Tickets
- [ ] Payments: wallet charging
- [ ] Payments: receipts
- [ ] Payments: transactions
- [ ] Short links
- [ ] Segment pricing: factors and history
- [ ] Segment pricing: editable price sections
- [ ] Platform settings: rows and metadata editing
- [ ] Platform settings: dialogs and downloads
- [ ] Final cross-page verification

## Current checkpoint
- Completed: Shared shell and header, Sardis home, Satrap login, and reusable mobile disclosure/native dialog foundation.
- In progress: Customers: main page.
- Files changed: `src/pages/AdminCampaignsPage.tsx`, `src/pages/adminCampaignManagement/components/CampaignsTable.tsx`, `src/pages/adminCampaignManagement/components/CampaignRow.tsx`, `src/pages/adminCampaignManagement/components/CampaignActionButtons.tsx`, `src/pages/adminCampaignManagement/components/FiltersBar.tsx`, `src/pages/adminCampaignManagement/components/CampaignRow.test.tsx`, `src/pages/adminCampaignManagement/translations.ts`.
- Checks run and results: `npm run type-check` passed; CampaignRow and ActionModal tests passed (4 tests); changed-file Prettier check and `git diff --check` passed; graphify update pending.
- Known issues: None confirmed.
- Next exact action: Refresh graphify, commit the campaign unit, then inspect the customer main table and details actions.
