# Wallet charge formatting and validation

## Amount entry

- The charge field displays comma-separated digits while accepting English, Persian, and Arabic digits. Editing, pasting, clearing, and recommended amount selection update the formatted input.
- Positive amounts up to the frontend maximum have an English or Persian description in Toman, using billion, million, thousand, and remaining Toman units as needed. For example, 1,250,000 is shown as “1 million 250 thousand Toman” or “۱ میلیون و ۲۵۰ هزار تومان”.
- Recommended amounts include 200 million, 500 million, 1 billion, and 2 billion Toman after the existing 100 million option.
- The deposit receipt dialog displays the charge amount, 10% tax, and total to transfer in English or Persian.
- Formatting affects display only. Payment and deposit requests continue to use numeric amounts and the existing 10% tax calculation.

## Validation and translations

- Shared constants in `src/pages/wallet/constants.ts` define the frontend minimum (1,000,000 Toman), maximum (2,000,000,000 Toman), gateway increment (10,000 Toman), and deposit increment (100,000 Toman). These limits apply to the entered amount before tax. The gateway increment was previously 1,000 Toman; the deposit increment is unchanged.
- Amounts above the maximum remain in the input and produce an error instead of being automatically reduced. Invalid amounts cannot be submitted.
- If a gateway-valid amount is not a multiple of the deposit increment, selecting deposit payment shows an explanation; gateway payment remains available. For example, 1,150,000 Toman is valid for the gateway increment but not the deposit increment.
- English and Persian validation messages insert the shared limit or increment rather than hard-coding it. Visible validation messages and their number formatting update when the interface language changes. Backend-provided error messages remain as returned by the backend.

## Backend compatibility

The inspected backend validates the submitted, tax-inclusive amount for both gateway charges and deposit receipts against a maximum of 1,000,000,000 Toman. For example, the 1 billion and 2 billion recommended amounts produce requests for 1.1 billion and 2.2 billion Toman after tax; both exceed that backend limit until it is raised. The frontend tests mock the API and do not verify deployed backend or payment-provider limits.

## Verification

Focused tests cover input formatting and editing, the order and selection of the new recommended amounts, localized amount descriptions and errors, language changes, maximum and increment validation, and numeric tax-inclusive values sent to the gateway or deposit preview. TypeScript and ESLint checks were also run for these changes.
