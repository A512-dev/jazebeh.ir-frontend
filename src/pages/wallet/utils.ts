import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';

export const formatWalletDatetime = (iso: string, language: string) => {
  try {
    const jsDate = new Date(iso);
    if (language === 'fa') {
      const tehranMs = jsDate.getTime() + 3.5 * 60 * 60 * 1000;
      const tehranDate = new Date(tehranMs);
      const dobj = new DateObject({
        date: tehranDate,
        calendar: persian,
        locale: persian_fa,
      });
      return dobj.format('YYYY/MM/DD HH:mm:ss');
    }
    return jsDate.toLocaleString(undefined, { hour12: false });
  } catch {
    return iso;
  }
};

export const recommendedAmounts = [
  10_000_000, 15_000_000, 30_000_000, 50_000_000, 100_000_000, 200_000_000,
  500_000_000, 1_000_000_000, 2_000_000_000, 3_000_000_000, 4_000_000_000,
  5_000_000_000, 6_000_000_000, 7_000_000_000, 8_000_000_000,
];

export const normalizeAmountDigits = (value: string): string => {
  const normalized = value
    .replace(/[۰-۹٠-٩]/g, digit => {
      const code = digit.charCodeAt(0);
      return String(code - (code >= 0x06f0 ? 0x06f0 : 0x0660));
    })
    .replace(/٬/g, ',')
    .trim();
  // Validate complete pasted/grouped amounts before discarding separators.
  // Invalid syntax stays visible and fails the wallet's digits-only check.
  return /^\d{1,3}(?:,\d{3})+$/.test(normalized)
    ? normalized.replace(/,/g, '')
    : normalized;
};

export const formatWalletAmountInput = (value: string): string => {
  if (!/^\d+$/.test(value)) return value;
  const firstGroupLength = value.length % 3 || 3;
  const groups = [value.slice(0, firstGroupLength)];
  for (let index = firstGroupLength; index < value.length; index += 3) {
    groups.push(value.slice(index, index + 3));
  }
  return groups.join(',');
};

export const formatChargeDescription = (
  amount: number,
  language: string
): string => {
  const isPersian = language.toLowerCase() === 'fa';
  const units = isPersian
    ? ([
        [1_000_000_000, 'میلیارد'],
        [1_000_000, 'میلیون'],
        [1_000, 'هزار'],
        [1, ''],
      ] as const)
    : ([
        [1_000_000_000, 'billion'],
        [1_000_000, 'million'],
        [1_000, 'thousand'],
        [1, ''],
      ] as const);
  let remaining = amount;
  const parts: string[] = [];
  for (const [size, label] of units) {
    const count = Math.floor(remaining / size);
    remaining %= size;
    if (count)
      parts.push(
        `${count.toLocaleString(isPersian ? 'fa-IR' : 'en-US')}${label ? ` ${label}` : ''}`
      );
  }
  return `${parts.join(isPersian ? ' و ' : ' ')} ${isPersian ? 'تومان' : 'Toman'}`;
};
