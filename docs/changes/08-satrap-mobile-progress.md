## Fixed decisions

Follow the supplied Luna implementation handoff. The user also explicitly asked to restore the prior desktop presentation after the dialog/layout changes; preserve that restoration.

## Checklist

- [x] Foundation: responsive content and header (implemented; TypeScript verified; visual check pending)
- [x] Foundation: expandable rows and dialogs (implemented; automated behavior tests and TypeScript verified; visual dialog checks pending)
- [x] Login (implemented; TypeScript verified; keyboard and visual checks pending)
- [x] Sardis home (implemented; TypeScript verified; visual check pending)
- [x] Campaigns (implemented; TypeScript and focused tests verified; date/time picker visual check pending)
- [x] Customers: main page (implemented; TypeScript and focused test verified; visual check pending)
- [x] Customers: nested dialogs and tables (implemented; TypeScript and focused tests verified; visual nested-dialog check pending)
- [x] Line numbers: rows and editing (implemented; TypeScript, focused tests, and changed-file lint verified; visual check pending)
- [ ] Line numbers: touch ordering and create dialog (create/confirmation dialogs implemented and tested; touch ordering blocked by npm peer resolution)
- [x] Tickets (implemented; TypeScript, focused interaction tests, and changed-file lint verified; visual check pending)
- [x] Payments: wallet charging (implemented; TypeScript, focused calculation/confirmation tests, and changed-file lint verified; visual check pending)
- [ ] Payments: receipts
- [ ] Payments: transactions
- [ ] Short links
- [ ] Segment pricing: factors and history
- [ ] Segment pricing: editable price sections
- [ ] Platform settings: rows and metadata editing
- [ ] Platform settings: dialogs and downloads
- [ ] Final cross-page verification

## Current checkpoint

- Completed: Responsive shell/header, Sardis home, login, shared expandable-row/dialog foundation, campaigns, customers main page, customer nested dialogs/tables, and line-number rows/editing. The latest prior commits also restore the desktop campaign and customer-dialog presentation.
- In progress: Payments: wallet charging completed automatically; line-number touch ordering remains blocked by the repository's existing npm peer conflict.
- Files changed: `src/components/ConfirmationModal.tsx`, `src/pages/adminPayments/components/AdminChargeWalletSection.tsx`, `src/pages/adminPayments/components/AdminChargeWalletSection.test.tsx`.
- Checks run and results: `npm run type-check` passed; wallet charging tests passed (2 tests); targeted ESLint, Prettier, and `git diff --check` passed. Visual verification remains pending because the browser surface was unavailable.
- Known issues: `npm install @dnd-kit/react@0.5.3` failed with ERESOLVE: existing `react-scripts@5.0.1` declares optional TypeScript `^3.2.1 || ^4`, while the repository uses TypeScript 5.9.3. Per plan, no force/legacy peer bypass or compiler downgrade was used. No browser or physical-device visual verification has been performed.
- Next exact action: Refresh graphify and commit wallet charging, then begin Payments: receipts. Revisit line-number touch ordering only if the dependency conflict can be resolved without bypassing peer checks.

## Remaining steps

Line-number touch ordering and create dialog; tickets; payments wallet charging, receipts, and transactions; short links; segment pricing factors/history and editable price sections; platform settings rows/metadata and dialogs/downloads; final cross-page verification.
