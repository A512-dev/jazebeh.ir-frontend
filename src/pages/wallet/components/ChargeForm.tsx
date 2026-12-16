import React from 'react';
import Button from '../../../components/ui/Button';
import { WalletCopy } from '../translations';
import {
  formatChargeDescription,
  formatWalletAmountInput,
  normalizeAmountDigits,
} from '../utils';
import { MAX_DEPOSIT_CHARGE, MAX_GATEWAY_CHARGE } from '../constants';

interface ChargeFormProps {
  amount: number | '';
  inputValue: string;
  error: string;
  gatewayError?: string;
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
  gatewayError,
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
  const maxDisplayAmount = Math.max(MAX_GATEWAY_CHARGE, MAX_DEPOSIT_CHARGE);
  const updateInput = (
    input: HTMLInputElement,
    value: string,
    cursor: number,
    editingFormattedDigits = false
  ) => {
    // Digit edits can temporarily disturb commas inserted by our formatter.
    // Pasted/replacement values use strict grouping validation instead.
    const digits = normalizeAmountDigits(
      editingFormattedDigits ? value.replace(/[,٬]/g, '') : value
    );
    const prefix = value.slice(0, cursor);
    const digitsBeforeCursor = (
      /^\d*$/.test(digits) ? prefix.replace(/[,٬]/g, '') : prefix
    ).trimStart().length;
    onAmountChange(digits);
    requestAnimationFrame(() => {
      if (document.activeElement !== input) return;
      if (!/^\d*$/.test(digits)) {
        input.setSelectionRange(digitsBeforeCursor, digitsBeforeCursor);
        return;
      }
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
          onChange={event => {
            const nativeEvent = event.nativeEvent as InputEvent;
            const editingFormattedDigits =
              /^\d*$/.test(inputValue) &&
              (nativeEvent.inputType?.startsWith('delete') ||
                (['insertText', 'insertCompositionText'].includes(
                  nativeEvent.inputType
                ) &&
                  /^[0-9۰-۹٠-٩]+$/.test(nativeEvent.data || '')));
            updateInput(
              event.currentTarget,
              event.currentTarget.value,
              event.currentTarget.selectionStart ?? 0,
              editingFormattedDigits
            );
          }}
          onPaste={event => {
            const pasted = normalizeAmountDigits(
              event.clipboardData.getData('text/plain')
            );
            if (!/^\d+$/.test(pasted) || !/^\d*$/.test(inputValue)) return;
            event.preventDefault();
            const input = event.currentTarget;
            const start = input.selectionStart ?? input.value.length;
            const end = input.selectionEnd ?? start;
            const prefix = input.value.slice(0, start).replace(/,/g, '');
            const suffix = input.value.slice(end).replace(/,/g, '');
            updateInput(
              input,
              prefix + pasted + suffix,
              prefix.length + pasted.length
            );
          }}
          onKeyDown={event => {
            const input = event.currentTarget;
            if (!/^\d*$/.test(inputValue)) return;
            const start = input.selectionStart ?? 0;
            const end = input.selectionEnd ?? 0;
            if (start !== end) return;
            if (event.key === 'Backspace' && input.value[start - 1] === ',') {
              event.preventDefault();
              updateInput(
                input,
                input.value.slice(0, start - 2) + input.value.slice(start),
                start - 2,
                true
              );
            } else if (event.key === 'Delete' && input.value[start] === ',') {
              event.preventDefault();
              updateInput(
                input,
                input.value.slice(0, start) + input.value.slice(start + 2),
                start,
                true
              );
            }
          }}
          aria-describedby={
            amount !== '' && amount > 0 && amount <= maxDisplayAmount
              ? 'chargeAmountDescription'
              : undefined
          }
          className='w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500'
          placeholder={copy.amountPlaceholder}
        />
        {amount !== '' && amount > 0 && amount <= maxDisplayAmount && (
          <p
            id='chargeAmountDescription'
            className='mt-1 text-sm text-gray-600'
            aria-live='polite'
          >
            {formatChargeDescription(amount, language)}
          </p>
        )}
        {(error || depositError || gatewayError) && (
          <p className='mt-1 text-sm text-red-600' role='alert'>
            {error || depositError || gatewayError}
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
          disabled={!!error || !!gatewayError || amount === ''}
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
