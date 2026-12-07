export interface ProformaData {
  invoice_number?: string;
  date?: string;
  service?: { description?: string; quantity?: number };
  amount?: number;
  tax?: number;
  amount_with_tax?: number;
  notes?: string;
  buyer?: Record<string, unknown>;
  seller?: Record<string, unknown>;
  lang?: string;
}
