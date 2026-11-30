## Fixed decisions
Follow the supplied Luna implementation handoff. No later user changes.

## Checklist
- [x] Foundation: responsive content and header (implemented; TypeScript verified; visual check pending)
- [x] Foundation: expandable rows and dialogs (implemented; automated behavior tests and TypeScript verified; visual dialog checks pending)
- [x] Login (implemented; TypeScript verified; keyboard and visual checks pending)
- [x] Sardis home (implemented; TypeScript verified; visual check pending)
- [x] Campaigns (implemented; TypeScript and focused tests verified; date/time picker visual check pending)
- [x] Customers: main page (implemented; TypeScript and focused test verified; visual check pending)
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
- In progress: Customers: nested dialogs and tables.
- Files changed: `src/pages/adminCustomerManagement/AdminCustomerManagementPage.tsx`, `src/pages/adminCustomerManagement/components/CustomersTable.tsx`, `src/pages/adminCustomerManagement/components/CustomersTable.test.tsx`, `src/pages/adminCustomerManagement/components/FiltersBar.tsx`, `src/pages/adminCustomerManagement/components/TotalsGrid.tsx`, `src/pages/adminCustomerManagement/components/SharesPagination.tsx`, `src/pages/adminCustomerManagement/translations.ts`.
- Checks run and results: `npm run type-check` passed; CustomersTable and CampaignRow tests passed; changed-file Prettier check and `git diff --check` passed; graphify update pending.
- Known issues: None confirmed.
- Next exact action: Refresh graphify and commit this customer main-page unit, then inspect the existing customer/campaign/discount windows and nested tables.
