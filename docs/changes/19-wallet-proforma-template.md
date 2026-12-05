# 19 Wallet pro forma invoice template

The wallet deposit pro forma button requests `GET /api/v1/payments/proforma/preview-by-amount` with the tax-inclusive amount and language. The preview displays the returned invoice number, date, buyer name and company, national ID, postal code, phone, address, service description, pre-tax amount, tax, tax-inclusive amount and notes. Amounts are displayed in toman, matching the wallet. The backend currently returns `-` for the invoice number.

The preview uses the supplied invoice template for the seller's legal name, registration and economic numbers, national ID, postal address, website, bank, account number, IBAN, logo and stamp whenever the API returns a placeholder or omits the value. The preview endpoint currently returns a generic platform name and `N/A` for several seller fields. These template values should be confirmed against an authoritative company data source when one is available.

The preview endpoint does not provide the buyer's economic code, service code, unit, quantity, unit price or discount. These fields appear as a dash until a source is available. The service subtotal and final amount use the returned pre-tax amount; no discount is inferred. Customer fields can also be absent from individual accounts. Further backend or customer-profile investigation is needed to identify authoritative sources for missing fields. No extra queries are made by this UI.

The preview is a pro forma document generated before payment. The existing payment and receipt submission flow issues no final invoice through this preview.
