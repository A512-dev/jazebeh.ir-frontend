## Fixed decisions
Follow the supplied Luna implementation handoff. No later user changes.

## Checklist
- [x] Foundation: responsive content and header (implemented; TypeScript verified; visual check pending)
- [ ] Foundation: expandable rows and dialogs
- [ ] Login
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
- Completed: Repository review, graphify lookup, and baseline TypeScript check; shared shell now allows flex children to shrink safely and mobile header controls are in a dismissible menu; Sardis home cards wrap with direction-aware text alignment.
- In progress: Foundation: expandable rows and dialogs.
- Files changed: `src/App.tsx`, `src/components/Header.tsx`, `src/pages/AdminSardisPage.tsx`.
- Checks run and results: Baseline and implementation `npm run type-check` passed; graphify updated.
- Known issues: None confirmed.
- Next exact action: Build the shared Satrap expandable-record/dialog foundation after inspecting existing modal patterns.
