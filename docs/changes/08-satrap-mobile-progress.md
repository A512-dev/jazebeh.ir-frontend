## Fixed decisions
Follow the supplied Luna implementation handoff. No later user changes.

## Checklist
- [x] Foundation: responsive content and header (implemented; TypeScript verified; visual check pending)
- [ ] Foundation: expandable rows and dialogs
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
- Completed: Shared shell and header, Sardis home, and Satrap login responsive adaptations.
- In progress: Foundation: expandable rows and dialogs.
- Files changed: `src/App.tsx`, `src/components/Header.tsx`, `src/pages/AdminSardisPage.tsx`, `src/pages/adminLogin/index.tsx`, `src/pages/adminLogin/components/AdminCaptchaStep.tsx`, `src/pages/adminLogin/components/AdminOtpStep.tsx`.
- Checks run and results: `npm run type-check` passed; `git diff --check` passed; graphify updated.
- Known issues: None confirmed.
- Next exact action: Inspect existing Satrap modal patterns and add the smallest reusable mobile disclosure/dialog behavior before page-specific work.
