import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, jest } from '@jest/globals';
import { useCampaign } from '../hooks/useCampaign';
import { apiService } from '../services/api';
import CampaignCreationPage from './CampaignCreationPage';
import type { MockedFunction } from 'jest-mock';

jest.mock('../hooks/useCampaign');
jest.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ accessToken: 'token', user: null }),
}));
jest.mock('../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en', isRTL: false }),
}));
jest.mock('../hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('../hooks/useToast', () => ({
  useToast: () => ({
    showError: () => undefined,
    showSuccess: () => undefined,
  }),
}));
jest.mock('../contexts/NavigationContext', () => ({
  useNavigation: () => ({ navigate: () => undefined }),
}));
jest.mock('../hooks/useCampaignValidation', () => ({
  useCampaignValidation: () => ({
    isStepCompleted: () => true,
    isStepAccessible: () => true,
    canProceedToNextStep: () => true,
  }),
}));
jest.mock('../components/campaign/CampaignSegmentStep', () => ({
  __esModule: true,
  default: ({
    onAutoSelectingChange,
  }: {
    onAutoSelectingChange: (pending: boolean) => void;
  }) => (
    <>
      <button onClick={() => onAutoSelectingChange(true)}>
        Start automatic selection
      </button>
      <button onClick={() => onAutoSelectingChange(false)}>
        Complete automatic selection
      </button>
    </>
  ),
}));
jest.mock('../components/campaign/CampaignContentStep', () => () => null);
jest.mock('../components/campaign/CampaignBudgetStep', () => () => null);
jest.mock('../components/campaign/CampaignPaymentStep', () => () => null);

it('blocks wizard navigation and saving until automatic selection settles', async () => {
  jest.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  const next = jest.fn();
  (useCampaign as MockedFunction<typeof useCampaign>).mockReturnValue({
    currentStep: 1,
    campaignData: {
      uuid: 'uuid',
      segment: { platform: 'sms', audienceTargetingMethod: 'standard' },
      content: { lineNumber: '123', text: '' },
      budget: {},
      payment: {},
    },
    nextStep: next,
    goToStep: jest.fn(),
    updateLevel: jest.fn(),
    updateBudget: jest.fn(),
    resetCampaign: jest.fn(),
  } as any);
  const update = jest
    .spyOn(apiService, 'updateCampaign')
    .mockResolvedValue({ success: true } as any);
  render(<CampaignCreationPage />);
  fireEvent.click(
    screen.getByRole('button', { name: 'Start automatic selection' })
  );
  expect(
    (screen.getByRole('button', { name: 'common.next' }) as HTMLButtonElement)
      .disabled
  ).toBe(true);
  expect(
    (
      screen.getByRole('button', {
        name: 'dashboard.title',
      }) as HTMLButtonElement
    ).disabled
  ).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'common.next' }));
  expect(update).not.toHaveBeenCalled();
  expect(next).not.toHaveBeenCalled();
  fireEvent.click(
    screen.getByRole('button', { name: 'Complete automatic selection' })
  );
  fireEvent.click(screen.getByRole('button', { name: 'common.next' }));
  await waitFor(() => expect(next).toHaveBeenCalledTimes(1));
  expect(update).toHaveBeenCalledTimes(1);
  jest.restoreAllMocks();
});

it('keeps a restored uncertain selection locked and returns to its reset controls', () => {
  jest.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  const go = jest.fn();
  (useCampaign as MockedFunction<typeof useCampaign>).mockReturnValue({
    currentStep: 3,
    campaignData: {
      uuid: 'uuid',
      segment: {
        platform: 'sms',
        audienceTargetingMethod: 'smart_targeting',
        smartTargetingAutoSelectionState: 'uncertain',
      },
      content: { lineNumber: '123', text: '' },
      budget: {},
      payment: {},
    },
    goToStep: go,
    updateLevel: jest.fn(),
    updateBudget: jest.fn(),
    resetCampaign: jest.fn(),
  } as any);
  render(<CampaignCreationPage />);
  expect(go).toHaveBeenCalledWith(1);
  expect(
    (screen.getByRole('button', { name: 'common.next' }) as HTMLButtonElement)
      .disabled
  ).toBe(true);
  expect(
    (
      screen.getByRole('button', {
        name: 'dashboard.title',
      }) as HTMLButtonElement
    ).disabled
  ).toBe(true);
  jest.restoreAllMocks();
});
