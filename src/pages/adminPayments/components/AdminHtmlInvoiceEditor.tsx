export interface AdminHtmlInvoiceDraft {
  date: string;
  sellerName: string;
  sellerNationalId: string;
  sellerRegistrationNumber: string;
  sellerPostalCode: string;
  sellerWebsite: string;
  sellerAddress: string;
  buyerName: string;
  buyerNationalId: string;
  buyerPostalCode: string;
  buyerPhone: string;
  buyerAddress: string;
  items: AdminHtmlInvoiceItemDraft[];
  charges: string;
  subtotal: string;
  tax: string;
  payable: string;
  subtotalManual: boolean;
  taxManual: boolean;
  payableManual: boolean;
  bankName: string;
  iban: string;
  accountNumber: string;
  accountName: string;
}

export interface AdminHtmlInvoiceItemDraft {
  serviceDescription: string;
  serviceCode: string;
  serviceUnit: string;
  quantity: string;
  unitPrice: string;
  discount: string;
  lineTotal: string;
  grossTotal?: string;
}
