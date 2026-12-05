import React, { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, jest } from '@jest/globals';
import ChargeForm from './ChargeForm';
import { getWalletCopy } from '../translations';
import { formatChargeDescription, formatWalletAmountInput } from '../utils';

const Harness = ({ language = 'en' }: { language?: string }) => {
  const [inputValue, setInputValue] = useState('');
  const amount = inputValue ? Number(inputValue) : '';
  return (
    <ChargeForm
      amount={amount}
      inputValue={inputValue}
      error=''
      onAmountChange={setInputValue}
      onSelectRecommended={value => setInputValue(String(value))}
      onPay={() => undefined}
      onPayByDeposit={() => undefined}
      recommendedAmounts={[100_000_000]}
      currencyLabel='Toman'
      copy={getWalletCopy(language)}
      language={language}
    />
  );
};

describe('wallet charge amount', () => {
  it('formats pasted digits, supports clearing and updates recommended amounts', () => {
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
    render(<Harness />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '۱,۲۵۰,۰۰۰' } });
    expect(input.value).toBe('1,250,000');
    expect(screen.getByText('1 million 250 thousand Toman')).toBeTruthy();
    fireEvent.change(input, { target: { value: '' } });
    expect(input.value).toBe('');
    fireEvent.click(screen.getByRole('button', { name: '100,000,000 Toman' }));
    expect(input.value).toBe('100,000,000');
    expect(screen.getByText('100 million Toman')).toBeTruthy();
    jest.restoreAllMocks();
  });

  it('deletes a digit next to a separator', () => {
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
    render(<Harness />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '1234567' } });
    input.setSelectionRange(2, 2);
    fireEvent.keyDown(input, { key: 'Backspace' });
    expect(input.value).toBe('234,567');
    jest.restoreAllMocks();
  });

  it('keeps digit insertion and deletion working when formatter commas become temporarily ungrouped', () => {
    render(<Harness />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '12345678' } });
    expect(input.value).toBe('12,345,678');
    fireEvent.input(input, {
      target: { value: '129,345,678', selectionStart: 3 },
      inputType: 'insertText',
      data: '9',
    });
    expect(input.value).toBe('129,345,678');
    fireEvent.input(input, {
      target: { value: '129,34,678', selectionStart: 6 },
      inputType: 'deleteContentBackward',
    });
    expect(input.value).toBe('12,934,678');
    input.setSelectionRange(3, 3);
    fireEvent.keyDown(input, { key: 'Backspace' });
    expect(input.value).toBe('1,934,678');
    input.setSelectionRange(1, 1);
    fireEvent.keyDown(input, { key: 'Delete' });
    expect(input.value).toBe('134,678');
  });

  it('keeps the caret after the inserted digit when grouping changes', () => {
    jest.useFakeTimers();
    try {
      render(<Harness />);
      const input = screen.getByRole('textbox') as HTMLInputElement;
      input.focus();
      fireEvent.change(input, { target: { value: '1234567' } });
      fireEvent.input(input, {
        target: { value: '1,2934,567', selectionStart: 4 },
        inputType: 'insertText',
        data: '9',
      });
      act(() => {
        jest.advanceTimersByTime(20);
      });
      expect(input.value).toBe('12,934,567');
      expect(input.selectionStart).toBe(4);
      expect(input.selectionEnd).toBe(4);
    } finally {
      jest.useRealTimers();
    }
  });

  it('inserts valid localized grouped clipboard text at the selected digits', () => {
    render(<Harness />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '1234567' } });
    input.setSelectionRange(2, 5);
    fireEvent.paste(input, { clipboardData: { getData: () => '۲٬۰۰۰' } });
    expect(input.value).toBe('12,000,567');
  });

  it('rejects malformed pasted grouping while allowing the user to correct it', () => {
    render(<Harness />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.input(input, {
      target: { value: '1,000,000,00' },
      inputType: 'insertFromPaste',
      data: '1,000,000,00',
    });
    expect(input.value).toBe('1,000,000,00');
    fireEvent.input(input, {
      target: { value: '1,000,000,0' },
      inputType: 'deleteContentBackward',
    });
    expect(input.value).toBe('1,000,000,0');
    fireEvent.change(input, { target: { value: '1,000,000' } });
    expect(input.value).toBe('1,000,000');
  });

  it('formats long digit strings without losing or truncating digits', () => {
    const digits = '1'.repeat(100_000);
    const formatted = formatWalletAmountInput(digits);
    expect(formatted.replace(/,/g, '')).toBe(digits);
    expect(formatted.split(',').length).toBe(Math.ceil(digits.length / 3));
    expect(formatWalletAmountInput('1,00')).toBe('1,00');
  });

  it('describes exact mixed units in both languages', () => {
    expect(formatChargeDescription(1_250_001, 'en')).toBe(
      '1 million 250 thousand 1 Toman'
    );
    expect(formatChargeDescription(1_250_000, 'fa')).toBe(
      '۱ میلیون و ۲۵۰ هزار تومان'
    );
    expect(formatChargeDescription(1_000_000_000, 'en')).toBe(
      '1 billion Toman'
    );
    expect(formatChargeDescription(2_000_000_000, 'fa')).toBe(
      '۲ میلیارد تومان'
    );
  });
});
