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
    expect(
      formatWalletAmountMessage(
        getWalletCopy('en').errorDepositMaxAmount,
        8_000_000_000,
        'en'
      )
    ).toBe('Deposit amount must be at most 8,000,000,000 Toman');
    expect(
      formatWalletAmountMessage(
        getWalletCopy('fa').errorDepositMaxAmount,
        8_000_000_000,
        'fa'
      )
    ).toBe('مبلغ پرداخت با فیش باید حداکثر ۸٬۰۰۰٬۰۰۰٬۰۰۰ تومان باشد');
    expect(
      formatWalletAmountMessage(
        getWalletCopy('en').errorGatewayDepositOnly,
        2_000_000_000,
        'en'
      )
    ).toBe(
      'Amounts above 2,000,000,000 Toman can only be paid via deposit receipt'
    );
    expect(
      formatWalletAmountMessage(
        getWalletCopy('fa').errorGatewayDepositOnly,
        2_000_000_000,
        'fa'
      )
    ).toBe(
      'مبالغ بیشتر از ۲٬۰۰۰٬۰۰۰٬۰۰۰ تومان فقط از طریق فیش واریزی قابل پرداخت است'
    );
  });
});
