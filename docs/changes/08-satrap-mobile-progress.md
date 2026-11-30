## Fixed decisions
Follow the supplied Luna implementation handoff. No later user changes.

## Checklist
- [x] Foundation: responsive content and header (implemented; TypeScript verified; visual check pending)
- [x] Foundation: expandable rows and dialogs (implemented; automated behavior tests and TypeScript verified; visual dialog checks pending)
- [x] Login (implemented; TypeScript verified; keyboard and visual checks pending)
- [x] Sardis home (implemented; TypeScript verified; visual check pending)
- [ ] Campaigns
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
- In progress: Campaigns.
- Files changed: `src/components/admin/MobileExpandableFields.tsx`, `src/components/admin/MobileExpandableFields.test.tsx`, `src/components/admin/SatrapDialog.tsx`, `src/components/admin/SatrapDialog.test.tsx` (previous completed units are recorded in prior commits).
- Checks run and results: `npm run type-check` passed; both focused tests passed; `git diff --check` passed; graphify updated.
- Known issues: None confirmed.
- Next exact action: Extend the current campaign mobile rows with summary/secondary fields and keep actions visible.
