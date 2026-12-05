import React from 'react';
import Button from '../../../components/ui/Button';
import { WalletCopy } from '../translations';
import {
  formatChargeDescription,
  formatWalletAmountInput,
  normalizeAmountDigits,
} from '../utils';
import { MAX_WALLET_CHARGE } from '../constants';

interface ChargeFormProps {
  amount: number | '';
  inputValue: string;
  error: string;
  depositError?: string;
  onAmountChange: (value: string) => void;
  language: string;
  onSelectRecommended: (amount: number) => void;
  onPay: () => void;
  onPayByDeposit: () => void;
  recommendedAmounts: number[];
  currencyLabel: string;
  copy: WalletCopy;
}

const ChargeForm: React.FC<ChargeFormProps> = ({
  amount,
  inputValue,
  error,
  depositError,
  onAmountChange,
  onSelectRecommended,
  onPay,
  onPayByDeposit,
  recommendedAmounts,
  currencyLabel,
  copy,
  language,
}) => {
  const updateInput = (
    input: HTMLInputElement,
    value: string,
    cursor: number
  ) => {
    const digits = normalizeAmountDigits(value);
    const digitsBeforeCursor = normalizeAmountDigits(
      value.slice(0, cursor)
    ).length;
    onAmountChange(digits);
    requestAnimationFrame(() => {
      if (document.activeElement !== input) return;
      let position = 0;
      let seen = 0;
      while (position < input.value.length && seen < digitsBeforeCursor) {
        if (/\d/.test(input.value[position])) seen++;
        position++;
      }
      input.setSelectionRange(position, position);
    });
  };

  return (
    <div className='space-y-4'>
      <h2 className='text-lg font-medium text-gray-900'>{copy.chargeTitle}</h2>
      <div>
        <label
          htmlFor='chargeAmount'
          className='block text-sm font-medium text-gray-700 mb-1'
        >
          {copy.amountLabel}
        </label>
        <input
          type='text'
          inputMode='numeric'
          dir='ltr'
          id='chargeAmount'
          value={formatWalletAmountInput(inputValue)}
          onChange={event =>
            updateInput(
              event.currentTarget,
              event.currentTarget.value,
              event.currentTarget.selectionStart ?? 0
            )
          }
          onKeyDown={event => {
            const input = event.currentTarget;
            const start = input.selectionStart ?? 0;
            const end = input.selectionEnd ?? 0;
            if (start !== end) return;
            if (event.key === 'Backspace' && input.value[start - 1] === ',') {
              event.preventDefault();
              updateInput(
                input,
                input.value.slice(0, start - 2) + input.value.slice(start),
                start - 2
              );
            } else if (event.key === 'Delete' && input.value[start] === ',') {
              event.preventDefault();
              updateInput(
                input,
                input.value.slice(0, start) + input.value.slice(start + 2),
                start
              );
            }
          }}
          aria-describedby={
            amount !== '' && amount > 0 && amount <= MAX_WALLET_CHARGE
              ? 'chargeAmountDescription'
              : undefined
          }
          className='w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500'
          placeholder={copy.amountPlaceholder}
        />
        {amount !== '' && amount > 0 && amount <= MAX_WALLET_CHARGE && (
          <p
            id='chargeAmountDescription'
            className='mt-1 text-sm text-gray-600'
            aria-live='polite'
          >
            {formatChargeDescription(amount, language)}
          </p>
        )}
        {(error || depositError) && (
          <p className='mt-1 text-sm text-red-600' role='alert'>
            {error || depositError}
          </p>
        )}
      </div>

      <div className='flex flex-wrap gap-2'>
        {recommendedAmounts.map(value => (
          <Button
            key={value}
            variant='outline'
            onClick={() => onSelectRecommended(value)}
            className='px-4 py-2'
          >
            {value.toLocaleString()} {currencyLabel}
          </Button>
        ))}
      </div>

      <div className='pt-2 space-y-2'>
        <Button
          variant='primary'
          disabled={!!error || amount === ''}
          className='w-full'
          onClick={onPay}
        >
          {copy.pay}
        </Button>
        <Button
          variant='outline'
          disabled={!!error || amount === ''}
          className='w-full'
          onClick={onPayByDeposit}
        >
          {copy.payByDeposit}
        </Button>
      </div>
    </div>
  );
};

export default ChargeForm;
