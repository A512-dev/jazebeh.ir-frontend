# 19 Wallet pro forma invoice template

The wallet deposit pro forma button requests `GET /api/v1/payments/proforma/preview-by-amount` with the tax-inclusive amount and language. The preview displays the returned invoice number, date, buyer name and company, national ID, postal code, phone, address, service description, pre-tax amount, tax, tax-inclusive amount and notes. Amounts are displayed in toman, matching the wallet. The backend currently returns `-` for the invoice number.

The preview uses the supplied invoice template for the seller's legal name, registration number, national ID, postal address, website, bank, account number, IBAN, logo and stamp whenever the API returns a placeholder or omits the value. Seller and buyer economic code rows are omitted from the invoice. Change the seller fallback values in `src/pages/wallet/utils/proformaDefaults.ts`:

- Company name: `شرکت راه‌کارهای هدفمند خلاق (سهامی خاص)` (Persian), `Khalagh Targeted Solutions Co.` (English)
- National ID: `14014229780`
- Registration number: `646905`
- Postal code: `1967758454`
- Address: Tehran office address in Persian and English
- Bank: `اقتصادنوین` (Persian), `Eghtesad Novin` (English)
- IBAN: `IR770550011744507450752001`
- Website: `jazebeh.ir`

The preview endpoint currently returns a generic platform name and `N/A` for several seller fields, so the fallback values should be confirmed against an authoritative company data source when one is available.

The preview renders service code, unit, quantity, unit price, discount and line total when the endpoint provides them. Missing optional item values display as a dash. The service subtotal and final amount fall back to the returned pre-tax amount. Customer fields can also be absent from individual accounts. No extra queries are made by this UI.

The preview is a pro forma document generated before payment. The existing payment and receipt submission flow issues no final invoice through this preview.
