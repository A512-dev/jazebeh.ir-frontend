import React, { useEffect, useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import Button from '../../../components/ui/Button';
import SatrapDialog from '../../../components/admin/SatrapDialog';
import { AdminTransactionItem } from '../../../types/payments';
import { AdminPaymentsCopy } from '../translations';
import './AdminHtmlInvoiceEditor.css';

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
}

interface AdminHtmlInvoiceEditorProps {
  transaction: AdminTransactionItem;
  language: 'en' | 'fa';
  copy: AdminPaymentsCopy;
  draft?: AdminHtmlInvoiceDraft;
  onDraftChange: (draft: AdminHtmlInvoiceDraft) => void;
  onClose: () => void;
}

const todayJalaliTehran = () => {
  const parts = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const part = (type: 'year' | 'month' | 'day') =>
    parts.find(item => item.type === type)?.value || '';
  return `${part('year')}-${part('month')}-${part('day')}`;
};

const makeDraft = (
  transaction: AdminTransactionItem,
  language: 'en' | 'fa'
): AdminHtmlInvoiceDraft => ({
  date: todayJalaliTehran(),
  sellerName:
    language === 'fa'
      ? 'شرکت راه‌کارهای هدفمند خلاق'
      : 'Khalagh Targeted Solutions Co.',
  sellerNationalId: '',
  sellerRegistrationNumber: '',
  sellerPostalCode: '',
  sellerWebsite: 'jazebeh.ir',
  sellerAddress: '',
  buyerName:
    transaction.customer?.company_name ||
    transaction.customer?.full_name ||
    transaction.customer_full_name ||
    '',
  buyerNationalId: transaction.customer?.national_id || '',
  buyerPostalCode: transaction.customer?.postal_code || '',
  buyerPhone:
    transaction.customer?.company_phone ||
    transaction.customer?.representative_mobile ||
    '',
  buyerAddress: transaction.customer?.company_address || '',
  items: [
    {
      serviceDescription: '',
      serviceCode: '',
      serviceUnit: 'unit',
      quantity: '',
      unitPrice: '1000000',
      discount: '',
      lineTotal: '',
    },
  ],
  charges: '0',
  subtotal: '',
  tax: '',
  payable: '',
  subtotalManual: false,
  taxManual: false,
  payableManual: false,
  bankName: '',
  iban: '',
  accountNumber: '',
  accountName: '',
});

const MAX_SAFE_INTEGER = BigInt(Number.MAX_SAFE_INTEGER);

const normalizeDigits = (raw: string) =>
  raw
    .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));

const parseAmount = (raw: string): bigint | undefined => {
  const normalized = normalizeDigits(raw)
    .replace(/[٬,\s]/g, '')
    .replace('٫', '.');
  if (!normalized || !/^-?\d+$/.test(normalized)) {
    return undefined;
  }
  try {
    const amount = BigInt(normalized);
    return amount > MAX_SAFE_INTEGER || amount < -MAX_SAFE_INTEGER
      ? undefined
      : amount;
  } catch {
    return undefined;
  }
};

const hasInvalidAmount = (raw: string) =>
  raw.trim() !== '' && parseAmount(raw) === undefined;

const hasInvalidQuantity = (raw: string) =>
  raw.trim() !== '' &&
  !/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalizeDigits(raw).replace('٫', '.'));

const amountText = (value: bigint | undefined, language: 'en' | 'fa') =>
  value === undefined
    ? ''
    : value.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-US');

const calculatedAmounts = (
  draft: AdminHtmlInvoiceDraft,
  language: 'en' | 'fa'
) => {
  const lineTotals = draft.items.map(item => parseAmount(item.lineTotal));
  const grossTotals = draft.items.map(item => {
    const lineTotal = parseAmount(item.lineTotal);
    const discount =
      item.discount.trim() === '' ? 0n : parseAmount(item.discount);
    if (lineTotal === undefined || discount === undefined) return undefined;
    const total = lineTotal + discount;
    return total > MAX_SAFE_INTEGER || total < -MAX_SAFE_INTEGER
      ? undefined
      : total;
  });
  const calculatedSubtotal =
    lineTotals.length && lineTotals.every(total => total !== undefined)
      ? lineTotals.reduce<bigint>((total, itemTotal) => total + itemTotal!, 0n)
      : undefined;
  const summedSubtotal =
    calculatedSubtotal !== undefined &&
    (calculatedSubtotal > MAX_SAFE_INTEGER ||
      calculatedSubtotal < -MAX_SAFE_INTEGER)
      ? undefined
      : calculatedSubtotal;
  const subtotal = draft.subtotalManual
    ? parseAmount(draft.subtotal)
    : summedSubtotal;
  const roundedDefaultTax =
    subtotal === undefined
      ? undefined
      : ((subtotal < 0n ? -1n : 1n) *
          ((subtotal < 0n ? -subtotal : subtotal) + 5n)) /
        10n;
  const safeDefaultTax =
    roundedDefaultTax !== undefined &&
    (roundedDefaultTax > MAX_SAFE_INTEGER ||
      roundedDefaultTax < -MAX_SAFE_INTEGER)
      ? undefined
      : roundedDefaultTax;
  const tax = draft.taxManual ? parseAmount(draft.tax) : safeDefaultTax;
  const charges = parseAmount(draft.charges);
  const calculatedPayable =
    subtotal !== undefined && tax !== undefined && charges !== undefined
      ? subtotal + tax + charges
      : undefined;
  const safePayable =
    calculatedPayable !== undefined &&
    (calculatedPayable > MAX_SAFE_INTEGER ||
      calculatedPayable < -MAX_SAFE_INTEGER)
      ? undefined
      : calculatedPayable;
  const payable = draft.payableManual
    ? parseAmount(draft.payable)
    : safePayable;
  return {
    grossTotals: grossTotals.map(total => amountText(total, language)),
    subtotal: amountText(subtotal, language),
    tax: amountText(tax, language),
    payable: amountText(payable, language),
  };
};

const Field = ({
  label,
  value,
  onChange,
  full = false,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  full?: boolean;
  type?: string;
}) => (
  <label
    className={`admin-html-invoice__field${full ? ' admin-html-invoice__field--full' : ''}`}
  >
    <span className='admin-html-invoice__label'>{label}</span>
    <input
      className='admin-html-invoice__input'
      type={type}
      value={value}
      onChange={event => onChange(event.target.value)}
    />
  </label>
);

const Locked = ({ value }: { value: string }) => (
  <span className='admin-html-invoice__locked'>
    <Lock aria-hidden='true' className='me-1 h-3.5 w-3.5 shrink-0' />
    {value}
  </span>
);

const MoneyField = ({
  label,
  value,
  manual,
  calculated,
  overrideLabel,
  restoreLabel,
  invalidLabel,
  onChange,
  onToggleManual,
}: {
  label: string;
  value: string;
  manual: boolean;
  calculated: string;
  overrideLabel: string;
  restoreLabel: string;
  invalidLabel: string;
  onChange: (value: string) => void;
  onToggleManual: () => void;
}) => (
  <div className='admin-html-invoice__money-field'>
    <span className='admin-html-invoice__label'>{label}</span>
    <input
      className='admin-html-invoice__input'
      inputMode='decimal'
      aria-label={label}
      aria-invalid={manual && hasInvalidAmount(value)}
      title={manual && hasInvalidAmount(value) ? invalidLabel : undefined}
      value={manual ? value : calculated}
      readOnly={!manual}
      onChange={event => onChange(event.target.value)}
    />
    <button
      type='button'
      className='admin-html-invoice__override'
      onClick={onToggleManual}
    >
      {manual ? restoreLabel : overrideLabel}
    </button>
  </div>
);

const AdminHtmlInvoiceEditor: React.FC<AdminHtmlInvoiceEditorProps> = ({
  transaction,
  language,
  copy,
  draft,
  onDraftChange,
  onClose,
}) => {
  const initialDraft = useMemo(
    () => draft || makeDraft(transaction, language),
    [draft, transaction, language]
  );
  const [value, setValue] = useState(initialDraft);

  useEffect(() => {
    setValue(draft || makeDraft(transaction, language));
  }, [draft, transaction, language]);

  const update = <K extends keyof AdminHtmlInvoiceDraft>(
    key: K,
    next: AdminHtmlInvoiceDraft[K]
  ) => {
    const nextDraft = { ...value, [key]: next };
    setValue(nextDraft);
    onDraftChange(nextDraft);
  };

  const updateItem = <K extends keyof AdminHtmlInvoiceItemDraft>(
    index: number,
    key: K,
    next: AdminHtmlInvoiceItemDraft[K]
  ) => {
    update(
      'items',
      value.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: next } : item
      )
    );
  };

  const addItem = () => {
    update('items', [
      ...value.items,
      {
        serviceDescription: '',
        serviceCode: '',
        serviceUnit: 'unit',
        quantity: '',
        unitPrice: '1000000',
        discount: '',
        lineTotal: '',
      },
    ]);
  };

  const unavailable = copy.transactions.htmlInvoice.unavailable;
  const amounts = calculatedAmounts(value, language);

  return (
    <SatrapDialog
      open
      title={copy.transactions.htmlInvoice.editorTitle}
      closeLabel={copy.transactions.htmlInvoice.close}
      presentation='full-screen'
      desktopMaxWidthClassName='sm:max-w-6xl'
      desktopHeaderTone='plain'
      desktopCloseButtonMode='label'
      onClose={onClose}
    >
      <div
        className='admin-html-invoice'
        dir={language === 'fa' ? 'rtl' : 'ltr'}
      >
        <div className='admin-html-invoice__sheet'>
          <header className='admin-html-invoice__header'>
            <img
              className='admin-html-invoice__logo'
              src='/assets/invoice-logo.png'
              alt='Jazebeh'
            />
            <div>
              <h1 className='admin-html-invoice__title'>
                {copy.transactions.htmlInvoice.documentTitle}
              </h1>
              <p className='admin-html-invoice__company'>{value.sellerName}</p>
            </div>
            <div className='admin-html-invoice__meta'>
              <div className='admin-html-invoice__meta-row'>
                <span>{copy.transactions.htmlInvoice.invoiceNumber}</span>
                <Locked value={unavailable} />
              </div>
              <div className='admin-html-invoice__meta-row'>
                <label htmlFor='html-invoice-date'>
                  {copy.transactions.htmlInvoice.date}
                </label>
                <input
                  id='html-invoice-date'
                  className='admin-html-invoice__input'
                  type='text'
                  inputMode='numeric'
                  placeholder='YYYY-MM-DD'
                  value={value.date}
                  onChange={event => update('date', event.target.value)}
                />
              </div>
            </div>
          </header>

          <section className='admin-html-invoice__section'>
            <div className='admin-html-invoice__section-title'>
              {copy.transactions.htmlInvoice.seller}
            </div>
            <div className='admin-html-invoice__grid'>
              <Field
                label={copy.transactions.htmlInvoice.name}
                value={value.sellerName}
                onChange={next => update('sellerName', next)}
              />
              <Field
                label={copy.transactions.htmlInvoice.nationalId}
                value={value.sellerNationalId}
                onChange={next => update('sellerNationalId', next)}
              />
              <Field
                label={copy.transactions.htmlInvoice.registrationNumber}
                value={value.sellerRegistrationNumber}
                onChange={next => update('sellerRegistrationNumber', next)}
              />
              <Field
                label={copy.transactions.htmlInvoice.postalCode}
                value={value.sellerPostalCode}
                onChange={next => update('sellerPostalCode', next)}
              />
              <Field
                label={copy.transactions.htmlInvoice.website}
                value={value.sellerWebsite}
                onChange={next => update('sellerWebsite', next)}
              />
              <Field
                full
                label={copy.transactions.htmlInvoice.address}
                value={value.sellerAddress}
                onChange={next => update('sellerAddress', next)}
              />
            </div>
          </section>

          <section className='admin-html-invoice__section'>
            <div className='admin-html-invoice__section-title'>
              {copy.transactions.htmlInvoice.buyer}
            </div>
            <div className='admin-html-invoice__grid'>
              <Field
                label={copy.transactions.htmlInvoice.name}
                value={value.buyerName}
                onChange={next => update('buyerName', next)}
              />
              <Field
                label={copy.transactions.htmlInvoice.nationalId}
                value={value.buyerNationalId}
                onChange={next => update('buyerNationalId', next)}
              />
              <Field
                label={copy.transactions.htmlInvoice.phone}
                value={value.buyerPhone}
                onChange={next => update('buyerPhone', next)}
              />
              <Field
                label={copy.transactions.htmlInvoice.postalCode}
                value={value.buyerPostalCode}
                onChange={next => update('buyerPostalCode', next)}
              />
              <Field
                full
                label={copy.transactions.htmlInvoice.address}
                value={value.buyerAddress}
                onChange={next => update('buyerAddress', next)}
              />
            </div>
          </section>

          <div className='admin-html-invoice__line-item'>
            <table className='admin-html-invoice__table'>
              <thead>
                <tr>
                  <th>{copy.transactions.htmlInvoice.row}</th>
                  <th>{copy.transactions.htmlInvoice.code}</th>
                  <th>{copy.transactions.htmlInvoice.description}</th>
                  <th>{copy.transactions.htmlInvoice.unit}</th>
                  <th>{copy.transactions.htmlInvoice.quantity}</th>
                  <th>{copy.transactions.htmlInvoice.unitPrice}</th>
                  <th>{copy.transactions.htmlInvoice.total}</th>
                  <th>{copy.transactions.htmlInvoice.discount}</th>
                  <th>{copy.transactions.htmlInvoice.final}</th>
                  <th aria-label={copy.transactions.htmlInvoice.removeItem} />
                </tr>
              </thead>
              <tbody>
                {value.items.map((item, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>
                      <input
                        className='admin-html-invoice__input'
                        value={item.serviceCode}
                        onChange={event =>
                          updateItem(index, 'serviceCode', event.target.value)
                        }
                        aria-label={`${copy.transactions.htmlInvoice.code} ${index + 1}`}
                      />
                    </td>
                    <td>
                      <input
                        className='admin-html-invoice__input'
                        value={item.serviceDescription}
                        onChange={event =>
                          updateItem(
                            index,
                            'serviceDescription',
                            event.target.value
                          )
                        }
                        aria-label={`${copy.transactions.htmlInvoice.description} ${index + 1}`}
                      />
                    </td>
                    <td>
                      <input
                        className='admin-html-invoice__input'
                        value={item.serviceUnit}
                        onChange={event =>
                          updateItem(index, 'serviceUnit', event.target.value)
                        }
                        aria-label={`${copy.transactions.htmlInvoice.unit} ${index + 1}`}
                      />
                    </td>
                    <td>
                      <input
                        className='admin-html-invoice__input'
                        inputMode='decimal'
                        aria-invalid={hasInvalidQuantity(item.quantity)}
                        title={
                          hasInvalidQuantity(item.quantity)
                            ? copy.transactions.htmlInvoice.invalidQuantity
                            : undefined
                        }
                        value={item.quantity}
                        onChange={event =>
                          updateItem(index, 'quantity', event.target.value)
                        }
                        aria-label={`${copy.transactions.htmlInvoice.quantity} ${index + 1}`}
                      />
                    </td>
                    <td>
                      <input
                        className='admin-html-invoice__input'
                        inputMode='numeric'
                        aria-invalid={hasInvalidAmount(item.unitPrice)}
                        title={
                          hasInvalidAmount(item.unitPrice)
                            ? copy.transactions.htmlInvoice.invalidAmount
                            : undefined
                        }
                        value={item.unitPrice}
                        onChange={event =>
                          updateItem(index, 'unitPrice', event.target.value)
                        }
                        aria-label={`${copy.transactions.htmlInvoice.unitPrice} ${index + 1}`}
                      />
                    </td>
                    <td>
                      <span className='admin-html-invoice__calculated'>
                        {amounts.grossTotals[index] || unavailable}
                      </span>
                    </td>
                    <td>
                      <input
                        className='admin-html-invoice__input'
                        inputMode='numeric'
                        aria-invalid={hasInvalidAmount(item.discount)}
                        title={
                          hasInvalidAmount(item.discount)
                            ? copy.transactions.htmlInvoice.invalidAmount
                            : undefined
                        }
                        value={item.discount}
                        onChange={event =>
                          updateItem(index, 'discount', event.target.value)
                        }
                        aria-label={`${copy.transactions.htmlInvoice.discount} ${index + 1}`}
                      />
                    </td>
                    <td>
                      <input
                        className='admin-html-invoice__input'
                        inputMode='numeric'
                        aria-invalid={hasInvalidAmount(item.lineTotal)}
                        title={
                          hasInvalidAmount(item.lineTotal)
                            ? copy.transactions.htmlInvoice.invalidAmount
                            : undefined
                        }
                        value={item.lineTotal}
                        onChange={event =>
                          updateItem(index, 'lineTotal', event.target.value)
                        }
                        aria-label={`${copy.transactions.htmlInvoice.final} ${index + 1}`}
                      />
                    </td>
                    <td>
                      {value.items.length > 1 && (
                        <button
                          type='button'
                          className='admin-html-invoice__override'
                          onClick={() =>
                            update(
                              'items',
                              value.items.filter(
                                (_, itemIndex) => itemIndex !== index
                              )
                            )
                          }
                        >
                          {copy.transactions.htmlInvoice.removeItem}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Button variant='outline' onClick={addItem}>
              {copy.transactions.htmlInvoice.addItem}
            </Button>
          </div>

          <div className='admin-html-invoice__totals'>
            <div className='admin-html-invoice__bank'>
              <div className='admin-html-invoice__section-title'>
                {copy.transactions.htmlInvoice.payment}
              </div>
              <div className='admin-html-invoice__grid'>
                <Field
                  label={copy.transactions.htmlInvoice.bankName}
                  value={value.bankName}
                  onChange={next => update('bankName', next)}
                />
                <Field
                  label={copy.transactions.htmlInvoice.iban}
                  value={value.iban}
                  onChange={next => update('iban', next)}
                />
                <Field
                  label={copy.transactions.htmlInvoice.accountNumber}
                  value={value.accountNumber}
                  onChange={next => update('accountNumber', next)}
                />
                <Field
                  full
                  label={copy.transactions.htmlInvoice.accountName}
                  value={value.accountName}
                  onChange={next => update('accountName', next)}
                />
              </div>
            </div>
            <dl className='admin-html-invoice__totals-list'>
              <div className='admin-html-invoice__total-row'>
                <dt>{copy.transactions.htmlInvoice.charges}</dt>
                <dd>
                  <input
                    className='admin-html-invoice__input'
                    inputMode='numeric'
                    aria-label={copy.transactions.htmlInvoice.charges}
                    aria-invalid={hasInvalidAmount(value.charges)}
                    title={
                      hasInvalidAmount(value.charges)
                        ? copy.transactions.htmlInvoice.invalidAmount
                        : undefined
                    }
                    value={value.charges}
                    onChange={event => update('charges', event.target.value)}
                  />
                </dd>
              </div>
              <div className='admin-html-invoice__total-row'>
                <dt>{copy.transactions.htmlInvoice.subtotal}</dt>
                <dd>
                  <MoneyField
                    label={copy.transactions.htmlInvoice.subtotal}
                    value={value.subtotal}
                    manual={value.subtotalManual}
                    calculated={amounts.subtotal || unavailable}
                    overrideLabel={copy.transactions.htmlInvoice.manualOverride}
                    restoreLabel={copy.transactions.htmlInvoice.useCalculated}
                    invalidLabel={copy.transactions.htmlInvoice.invalidAmount}
                    onChange={next => update('subtotal', next)}
                    onToggleManual={() =>
                      update('subtotalManual', !value.subtotalManual)
                    }
                  />
                </dd>
              </div>
              <div className='admin-html-invoice__total-row'>
                <dt>{copy.transactions.htmlInvoice.tax}</dt>
                <dd>
                  <MoneyField
                    label={copy.transactions.htmlInvoice.tax}
                    value={value.tax}
                    manual={value.taxManual}
                    calculated={amounts.tax || unavailable}
                    overrideLabel={copy.transactions.htmlInvoice.manualOverride}
                    restoreLabel={copy.transactions.htmlInvoice.useCalculated}
                    invalidLabel={copy.transactions.htmlInvoice.invalidAmount}
                    onChange={next => update('tax', next)}
                    onToggleManual={() => update('taxManual', !value.taxManual)}
                  />
                </dd>
              </div>
              <div className='admin-html-invoice__total-row'>
                <dt>{copy.transactions.htmlInvoice.payable}</dt>
                <dd>
                  <MoneyField
                    label={copy.transactions.htmlInvoice.payable}
                    value={value.payable}
                    manual={value.payableManual}
                    calculated={amounts.payable || unavailable}
                    overrideLabel={copy.transactions.htmlInvoice.manualOverride}
                    restoreLabel={copy.transactions.htmlInvoice.useCalculated}
                    invalidLabel={copy.transactions.htmlInvoice.invalidAmount}
                    onChange={next => update('payable', next)}
                    onToggleManual={() =>
                      update('payableManual', !value.payableManual)
                    }
                  />
                </dd>
              </div>
            </dl>
          </div>
          <p className='admin-html-invoice__currency'>
            {copy.transactions.htmlInvoice.currency}
          </p>

          <div className='admin-html-invoice__signatures'>
            <div className='admin-html-invoice__signature'>
              {copy.transactions.htmlInvoice.sellerSignature}
              <img
                className='admin-html-invoice__stamp'
                src='/assets/invoice-stamp.png'
                alt=''
              />
            </div>
            <div className='admin-html-invoice__signature'>
              {copy.transactions.htmlInvoice.buyerSignature}
            </div>
          </div>
          <p className='admin-html-invoice__notice'>
            {copy.transactions.htmlInvoice.previewUnavailable}
          </p>
          <div className='admin-html-invoice__actions'>
            <Button variant='outline' onClick={onClose}>
              {copy.transactions.htmlInvoice.close}
            </Button>
            <Button
              disabled
              title={copy.transactions.htmlInvoice.previewUnavailable}
            >
              {copy.transactions.htmlInvoice.submit}
            </Button>
          </div>
        </div>
      </div>
    </SatrapDialog>
  );
};

export default AdminHtmlInvoiceEditor;
