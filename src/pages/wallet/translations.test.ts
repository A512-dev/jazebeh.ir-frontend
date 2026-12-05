import { describe, expect, it } from '@jest/globals';
import { formatWalletAmountMessage, getWalletCopy } from './translations';

describe('wallet amount validation messages', () => {
  it('inserts the supplied limit using the selected language', () => {
    expect(
      formatWalletAmountMessage(
        getWalletCopy('en').errorMultipleOf,
        25_000,
        'en'
      )
    ).toBe('Amount must be a multiple of 25,000 Toman');
    expect(
      formatWalletAmountMessage(
        getWalletCopy('fa').errorDepositMultipleOf,
        250_000,
        'fa'
      )
    ).toBe('مبلغ پرداخت با فیش باید مضربی از ۲۵۰٬۰۰۰ تومان باشد');
  });
});
