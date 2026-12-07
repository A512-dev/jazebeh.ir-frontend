# 30. Rial amounts on invoices

Wallet pro forma previews and admin HTML invoices display monetary amounts in rials (10 rials per toman). Admin invoice drafts use rials, while requests and saved invoice responses continue to use the API's whole-toman amounts. Editable invoice amounts must be multiples of 10 rials; automatic tax is rounded to the nearest toman. Other wallet and transaction views retain their existing units.

The pro forma display test imports its Jest globals explicitly so the development compiler can type-check it.

Monetary values in both invoice views include a localized rial label next to the amount, including editable fields.
