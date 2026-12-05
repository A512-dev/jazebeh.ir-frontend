import { describe, expect, it } from '@jest/globals';
import { parseCapacityInput } from './parseCapacityInput';

describe('exact capacity input parsing', () => {
  it.each([
    ['0', 0],
    ['-0', 0],
    ['00012', 12],
    ['1.0', 1],
    ['1e3', 1000],
    ['1000e-3', 1],
    ['.1e1', 1],
    ['0.0000000000000001e16', 1],
    ['9007199254740991', Number.MAX_SAFE_INTEGER],
    ['90071992547409910e-1', Number.MAX_SAFE_INTEGER],
    ['0e9999999999999999999999999', 0],
  ])('accepts exact whole-number value %s', (value, expected) => {
    expect(parseCapacityInput(value as string)).toBe(expected);
  });

  it.each([
    '',
    '.',
    '-',
    '-1',
    '0.5',
    '1.0000000000000001',
    '9007199254740991.1',
    '9007199254740992',
    '9007199254740993',
    '1000e-4',
    '1e-9999999999',
    '1e9999999999',
    '1e99999999999999999999',
    '1e',
    'Infinity',
    '0x10',
    '1,000',
  ])('rejects fractional, unsafe or malformed value %s', value => {
    expect(parseCapacityInput(value)).toBeNull();
  });
});
