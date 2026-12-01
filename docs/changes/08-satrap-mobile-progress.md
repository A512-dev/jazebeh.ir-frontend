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
- [x] Payments: receipts (implemented; TypeScript and focused interaction test verified; visual check pending)
- [x] Payments: transactions (implemented; TypeScript and focused interaction test verified; visual check pending)
- [x] Short links (implemented; TypeScript and changed-file lint verified; visual check pending)
- [x] Segment pricing: factors and history (implemented; TypeScript and focused interaction test verified; visual check pending)
- [x] Segment pricing: editable price sections (implemented; TypeScript and focused save interaction test verified; visual check pending)
- [x] Platform settings: rows and metadata editing (implemented; TypeScript and editor focus/no-mutation test verified; visual check pending)
- [ ] Platform settings: dialogs and downloads
- [ ] Final cross-page verification

## Current checkpoint

- Completed: Foundation, login, Sardis home, campaigns, customers, line-number rows/editing and dialogs, tickets, wallet charging, payment receipts and transactions, short links, segment pricing, and platform settings records are implemented. Desktop campaign and customer-dialog presentation was restored in earlier commits.
- In progress: Line-number touch ordering remains blocked by the existing npm peer conflict.
- Files changed: Platform settings table, focused editor test, and this checkpoint.
- Checks run and results: TypeScript, editor focus/no-mutation interaction test, targeted lint, and diff checks passed. Visual verification remains pending.
- Known issues: Installing `@dnd-kit/react@0.5.3` failed with ERESOLVE: existing `react-scripts@5.0.1` declares optional TypeScript `^3.2.1 || ^4`, while the repository uses TypeScript 5.9.3. No peer bypass or compiler downgrade was used. Browser and physical-device checks remain pending.
- Next exact action: Implement platform settings dialogs and downloads.

## Remaining steps

Line-number touch ordering; platform settings dialogs/downloads; final cross-page verification.
