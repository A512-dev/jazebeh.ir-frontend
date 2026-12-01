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
- [x] Platform settings: dialogs and downloads (implemented; TypeScript and shared dialog tests verified; visual check pending)
- [ ] Final cross-page verification (production build, CSP, TypeScript, and focused tests run; full suite has 3 unrelated failures; visual/device checks unavailable)

## Current checkpoint

- Completed: Foundation, login, Sardis home, campaigns, customers, line-number rows/editing and dialogs, tickets, wallet charging, payment receipts and transactions, short links, segment pricing, and platform settings are implemented. Desktop campaign and customer-dialog presentation was restored in earlier commits.
- In progress: Line-number touch ordering remains blocked by the existing npm peer conflict; cross-page visual and device verification remains outstanding.
- Files changed: This checkpoint; implementation units were committed individually.
- Checks run and results: Production build, CSP, TypeScript, changed-file lint/format checks, and six focused suites (7 tests) passed. Full suite: 32 suites passed, 3 failed (195 tests passed, 3 failed): `useCampaignValidation.test.ts` exact-capacity expectation, and `campaignUtils.test.ts` / `campaignCreationDraft.test.ts` short-link placeholder expectations. These paths were not changed in this session. Build warns about an unused variable in `ReportDetailsModal.tsx` and old Browserslist data. Browser host was unavailable; visual verification remains pending.
- Known issues: Installing `@dnd-kit/react@0.5.3` failed with ERESOLVE: existing `react-scripts@5.0.1` declares optional TypeScript `^3.2.1 || ^4`, while the repository uses TypeScript 5.9.3. No peer bypass or compiler downgrade was used. Browser and physical-device checks remain pending.
- Next exact action: Resolve the existing npm peer conflict without bypassing peer checks, implement touch ordering, then perform the specified viewport, interaction, RTL/LTR, theme, and device checks in an available browser.

## Remaining steps

Line-number touch ordering; final cross-page verification.
