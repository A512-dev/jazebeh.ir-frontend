const MAX_SAFE_INTEGER_DIGITS = String(Number.MAX_SAFE_INTEGER).length;

/** Parse a nonnegative safe integer without rounding away fractional digits.
 * Decimal and exponent notation remain supported when their exact value is
 * an integer. Expansion is bounded before any zeros are allocated. */
export const parseCapacityInput = (value: string): number | null => {
  const match = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(
    value.trim()
  );
  if (!match || !(match[2] || match[3])) return null;

  const fraction = match[3] || '';
  const digits = (match[2] + fraction).replace(/^0+/, '');
  if (!digits) return 0;
  if (match[1] === '-') return null;

  const exponent = Number(match[4] || '0');
  if (!Number.isSafeInteger(exponent)) return null;
  const decimalPlaces = fraction.length - exponent;
  const integerLength = digits.length - decimalPlaces;
  if (integerLength <= 0 || integerLength > MAX_SAFE_INTEGER_DIGITS)
    return null;

  let integerDigits: string;
  if (decimalPlaces > 0) {
    if (!/^0+$/.test(digits.slice(integerLength))) return null;
    integerDigits = digits.slice(0, integerLength);
  } else {
    integerDigits = digits + '0'.repeat(-decimalPlaces);
  }
  const result = Number(integerDigits);
  return Number.isSafeInteger(result) ? result : null;
};
