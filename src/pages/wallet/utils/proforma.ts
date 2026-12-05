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

const escapeHtml = (value: unknown) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    character =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        character
      ]!
  );

const available = (...values: unknown[]) =>
  values.find(value => {
    const text = String(value ?? '').trim();
    return text && text !== '-' && text.toUpperCase() !== 'N/A';
  });

export const buildProformaHtml = (
  input: ProformaData | { data?: ProformaData } | null | undefined,
  language: string
) => {
  const nested =
    input && typeof input === 'object' && 'data' in input
      ? input.data
      : undefined;
  const data: ProformaData =
    nested && typeof nested === 'object'
      ? nested
      : ((input || {}) as ProformaData);
  const fa = (language || data.lang || 'en').toLowerCase() === 'fa';
  const buyer = data.buyer || {};
  const seller = data.seller || {};
  const text = fa
    ? {
        title: 'پیش‌فاکتور فروش کالا و خدمات',
        company: 'شرکت راه‌کارهای هدفمند خلاق (سهامی خاص)',
        number: 'شماره پیش‌فاکتور',
        date: 'تاریخ',
        seller: 'مشخصات فروشنده',
        buyer: 'مشخصات خریدار',
        name: 'نام شخص / شرکت',
        national: 'شناسه ملی / کد ملی',
        registration: 'شماره ثبت',
        economic: 'شماره اقتصادی',
        postal: 'کد پستی',
        website: 'وب‌سایت',
        phone: 'تلفن',
        address: 'نشانی',
        row: 'ردیف',
        code: 'کد خدمت',
        description: 'شرح کالا / خدمت',
        unit: 'واحد',
        quantity: 'تعداد',
        unitPrice: 'مبلغ واحد',
        total: 'مبلغ کل',
        discount: 'تخفیف',
        final: 'مبلغ نهایی',
        payment: 'اطلاعات پرداخت',
        bank: 'بانک',
        iban: 'شماره شبا',
        account: 'شماره حساب',
        accountName: 'به نام',
        subtotal: 'جمع مبلغ خدمات',
        tax: 'مالیات و عوارض',
        payable: 'مبلغ قابل پرداخت',
        notes: 'توضیحات',
        sellerSign: 'مهر و امضای فروشنده',
        buyerSign: 'مهر و امضای خریدار',
        currency: 'مبالغ به تومان',
        print: 'چاپ / ذخیره PDF',
      }
    : {
        title: 'Pro Forma Invoice',
        company: 'Khalagh Targeted Solutions Co.',
        number: 'Pro forma number',
        date: 'Date',
        seller: 'Seller details',
        buyer: 'Buyer details',
        name: 'Person / company',
        national: 'National ID',
        registration: 'Registration number',
        economic: 'Economic code',
        postal: 'Postal code',
        website: 'Website',
        phone: 'Phone',
        address: 'Address',
        row: 'No.',
        code: 'Service code',
        description: 'Goods / service',
        unit: 'Unit',
        quantity: 'Quantity',
        unitPrice: 'Unit price',
        total: 'Total',
        discount: 'Discount',
        final: 'Final amount',
        payment: 'Payment details',
        bank: 'Bank',
        iban: 'IBAN',
        account: 'Account number',
        accountName: 'Account name',
        subtotal: 'Services subtotal',
        tax: 'Tax and duties',
        payable: 'Amount payable',
        notes: 'Notes',
        sellerSign: 'Seller signature and stamp',
        buyerSign: 'Buyer signature and stamp',
        currency: 'Amounts in toman',
        print: 'Print / save PDF',
      };
  const display = (value: unknown) => escapeHtml(available(value) ?? '—');
  const money = (value: unknown) =>
    typeof value === 'number' && Number.isFinite(value)
      ? value.toLocaleString(fa ? 'fa-IR' : 'en-US')
      : '—';
  const cell = (label: string, value: unknown, className = '') =>
    `<div class="info-cell ${className}"><div class="label">${label}</div><div class="value">${display(value)}</div></div>`;
  const date = new Intl.DateTimeFormat(
    fa ? 'fa-IR-u-ca-persian' : 'en-US-u-ca-persian',
    {
      timeZone: 'Asia/Tehran',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }
  ).format(new Date());
  const asset = `${window.location.origin}/assets`;
  const sellerName = available(seller.name, text.company);
  const legalSellerName =
    seller.name === 'پلتفرم جاذبه' || seller.name === 'Jazebeh Platform'
      ? text.company
      : sellerName;
  return `<!doctype html><html lang="${fa ? 'fa' : 'en'}" dir="${fa ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${text.title}</title>
<style>
@font-face{font-family:Invoice;src:url('${asset}/invoice-font.otf') format('opentype');font-display:block}
*{box-sizing:border-box}html,body{margin:0;background:#eaf1f5;color:#17313f;font-family:Invoice,Tahoma,sans-serif} .toolbar{position:sticky;top:0;z-index:1;text-align:center;padding:8px;background:#fff;border-bottom:1px solid #dbe6ec}button{font:inherit;border:0;border-radius:8px;padding:7px 14px;background:#0a76b7;color:white;cursor:pointer}.sheet{width:297mm;min-height:210mm;margin:12px auto;background:white;padding:7mm 8mm 5mm;box-shadow:0 8px 28px #27404f22;border-top:3mm solid #0a76b7}.header{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:4mm;padding-bottom:2mm;border-bottom:1.6px solid #0a76b7}.logo{width:25mm}.title{text-align:center}.title h1{margin:0;font-size:15pt;font-weight:400}.title .sub{font-size:7.5pt;color:#657985}.invoice-meta{justify-self:end;font-size:8pt}.invoice-meta div{margin:1mm 0}.invoice-meta span{display:inline-block;min-width:24mm;border-bottom:1px solid #678796;margin-inline-start:2mm}.section{margin-top:2.4mm;border:1px solid #b9cbd5;border-radius:2.5mm;overflow:hidden}.section-head{padding:1.2mm 2.5mm;background:#eaf7fc;color:#0d5d82;border-bottom:1px solid #b9cbd5;font-size:9pt}.info-grid{display:grid;grid-template-columns:repeat(3,1fr)}.info-cell{min-height:10mm;padding:1.4mm 2mm;border-inline-end:1px solid #dce6eb;border-bottom:1px solid #dce6eb}.info-cell.full{grid-column:1/-1}.label{font-size:6.3pt;color:#657985}.value{font-size:7.6pt;overflow-wrap:anywhere}.table-wrap{margin-top:2.4mm;border:1px solid #b9cbd5;border-radius:2.5mm;overflow:hidden}table{width:100%;border-collapse:collapse;table-layout:fixed}th{background:#145f82;color:white;font-weight:400;font-size:6.9pt;padding:1.2mm .75mm}td{border:1px solid #d4e0e6;padding:.85mm .75mm;text-align:center;font-size:7.1pt;overflow-wrap:anywhere}.total-area{display:grid;grid-template-columns:1.15fr .85fr;gap:2.5mm;margin-top:2.4mm}.bank-card,.totals{border:1px solid #b9cbd5;border-radius:2.5mm;overflow:hidden}.bank-card{padding:1.9mm;background:#f4fafd}.bank-title{font-size:8.4pt;color:#0d688f}.bank-line{display:flex;gap:2mm;margin:.45mm 0;font-size:7.15pt}.bank-line span{color:#657985;min-width:25mm}.totals .row{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #dbe5ea}.totals .row:last-child{background:#eaf7fc;border:0}.totals .row div{padding:1.4mm;font-size:7.4pt}.note{margin-top:2.3mm;padding:1.35mm 2.2mm;border:1px dashed #b8cad4;border-radius:2mm;font-size:7pt}.signatures{display:grid;grid-template-columns:1fr 1fr;gap:10mm;margin-top:3mm;text-align:center}.sign{min-height:19mm;position:relative;border-top:1px solid #ccd8de;font-size:7.4pt}.stamp{position:absolute;width:23mm;left:50%;transform:translateX(-50%);top:3.8mm}.footer{margin-top:2mm;padding-top:1mm;border-top:1px solid #d8e3e8;display:flex;justify-content:space-between;color:#657985;font-size:6.2pt}.money{direction:ltr;unicode-bidi:plaintext}@page{size:A4 landscape;margin:0}@media print{html,body{background:white}.toolbar{display:none}.sheet{width:297mm;min-height:210mm;margin:0;box-shadow:none;break-after:avoid-page}}
</style></head><body><div class="toolbar"><button onclick="window.print()">${text.print}</button></div><main class="sheet"><header class="header"><img class="logo" src="${asset}/invoice-logo.png" alt="Jazebeh"><div class="title"><h1>${text.title}</h1><div class="sub">${text.company}</div></div><div class="invoice-meta"><div>${text.number}<span>${display(data.invoice_number)}</span></div><div>${text.date}<span>${display(date)}</span></div></div></header>
<section class="section"><div class="section-head">${text.seller}</div><div class="info-grid">${cell(text.name, legalSellerName)}${cell(text.national, available(seller.national_id, '14014229780'))}${cell(text.registration, available(seller.registration_number, '646905'))}${cell(text.economic, available(seller.economic_code, '03611393430'))}${cell(text.postal, available(seller.postal_code, '1967758454'))}${cell(text.website, 'jazebeh.ir')}${cell(text.address, available(seller.address, fa ? 'تهران، بلوار نلسون ماندلا، کوچه نیلوفر، پلاک ۱۰، طبقه ۵، واحد ۱۱' : 'No. 10, floor 5, unit 11, Niloufar St., Nelson Mandela Blvd., Tehran'), 'full')}</div></section>
<section class="section"><div class="section-head">${text.buyer}</div><div class="info-grid">${cell(text.name, available(buyer.company_name, buyer.name))}${cell(text.national, buyer.national_id)}${cell(text.economic, buyer.economic_code)}${cell(text.postal, buyer.postal_code)}${cell(text.phone, available(buyer.company_phone, buyer.mobile))}${cell(text.address, buyer.address, 'full')}</div></section>
<div class="table-wrap"><table><colgroup><col style="width:5%"><col style="width:9%"><col style="width:31%"><col style="width:7%"><col style="width:9%"><col style="width:12%"><col style="width:10%"><col style="width:8%"><col style="width:9%"></colgroup><thead><tr>${[text.row, text.code, text.description, text.unit, text.quantity, text.unitPrice, text.total, text.discount, text.final].map(label => `<th>${label}</th>`).join('')}</tr></thead><tbody><tr><td>1</td><td>—</td><td>${display(data.service?.description)}</td><td>—</td><td>${display(data.service?.quantity)}</td><td>—</td><td class="money">${money(data.amount)}</td><td>—</td><td class="money">${money(data.amount)}</td></tr></tbody></table></div>
<div class="total-area"><div class="bank-card"><div class="bank-title">${text.payment}</div>${[
    [
      text.bank,
      available(
        seller.bank_name,
        fa ? 'اقتصادنوین' : 'Eghtesad Novin'
      ),
    ],
    [
      text.iban,
      available(seller.iban, seller.sheba, 'IR770550011744507450752001'),
    ],
    [text.account, available(seller.account_number)],
    [text.accountName, legalSellerName],
  ]
    .map(
      ([label, value]) =>
        `<div class="bank-line"><span>${label}</span><b>${display(value)}</b></div>`
    )
    .join('')}</div><div class="totals">${[
    [text.subtotal, data.amount],
    [text.tax, data.tax],
    [text.payable, data.amount_with_tax],
  ]
    .map(
      ([label, value]) =>
        `<div class="row"><div>${label}</div><div class="money">${money(value)}</div></div>`
    )
    .join('')}</div></div>
<div class="note">${text.notes} ${display(data.notes)}</div><div class="signatures"><div class="sign">${text.sellerSign}<img class="stamp" src="${asset}/invoice-stamp.png" alt=""></div><div class="sign">${text.buyerSign}</div></div><footer class="footer"><span>Jazebeh</span><span>jazebeh.ir</span><span>${text.currency}</span></footer></main></body></html>`;
};

export const openProformaPreview = (data: ProformaData, language: string) => {
  const blob = new Blob([buildProformaHtml(data, language)], {
    type: 'text/html',
  });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  if (!win) {
    const link = document.createElement('a');
    link.href = url;
    link.download = `proforma-${data.invoice_number || 'preview'}.html`;
    link.click();
    URL.revokeObjectURL(url);
  } else {
    win.focus();
    win.onload = () => URL.revokeObjectURL(url);
  }
};
