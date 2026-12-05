import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { jest, it, expect } from '@jest/globals';
import CreateBundlePage from './CreateBundlePage';
import { useCreateBundleForm } from './bundles/hooks/useCreateBundleForm';
import { prepareCampaignCreationDraft } from '../utils/campaignCreationDraft';
import { getBundlesCopy } from './bundles/translations';

jest.mock('./bundles/hooks/useCreateBundleForm');
jest.mock('../utils/campaignCreationDraft', () => ({
  ...require('@jest/globals').jest.requireActual(
    '../utils/campaignCreationDraft'
  ),
  prepareCampaignCreationDraft: require('@jest/globals').jest.fn(),
}));
jest.mock('../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en' }),
}));
jest.mock('../contexts/NavigationContext', () => ({
  useNavigation: () => ({ navigate: () => {} }),
}));
jest.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ user: { uuid: 'customer-1' } }),
}));
jest.mock('../hooks/useToast', () => ({
  useToast: () => ({ showError: () => {}, showSuccess: () => {} }),
}));
jest.mock('../components/campaign/content/useUrlValidation', () => ({
  useUrlValidation: () => ({
    linkError: null,
    handleLinkChange: () => {},
    clearError: () => {},
    validateUrl: () => true,
  }),
}));
jest.mock('./bundles/components/BundleFormHeader', () => () => null);
jest.mock('./bundles/components/BundleInfoSection', () => () => null);
jest.mock('./bundles/components/BundleTestCustomerSection', () => () => null);

it('retries saving the draft for an already created bundle without resubmitting', async () => {
  sessionStorage.clear();
  const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
  const submit = jest.fn<Promise<any>, []>().mockResolvedValue({ id: 12 });
  jest.mocked(useCreateBundleForm).mockReturnValue({
    values: { insertLink: false, link: '', shortLinkDomain: null },
    errors: {},
    submitError: null,
    submitting: false,
    setFieldValue: jest.fn(),
    submit,
  } as any);
  jest.mocked(prepareCampaignCreationDraft).mockReturnValue(false);
  const copy = getBundlesCopy('en');
  const view = render(<CreateBundlePage />);
  fireEvent.click(
    screen.getByRole('button', {
      name: copy.createPage.actions.saveAndCreateCampaign,
    })
  );
  const retry = await screen.findByRole('button', {
    name: copy.messages.retryDraft,
  });
  expect(screen.getByRole('alert').textContent).toContain(
    copy.messages.createdDraftSaveFailed
  );
  expect(retry).toBeTruthy();
  view.unmount();
  render(<CreateBundlePage />);
  localStorage.setItem(
    'campaign_creation_data',
    JSON.stringify({ segment: { campaignTitle: 'newer' } })
  );
  fireEvent.click(
    screen.getByRole('button', { name: copy.messages.retryDraft })
  );
  expect(confirm).toHaveBeenCalledWith(
    copy.messages.confirmRetryDraftReplacement
  );
  expect(prepareCampaignCreationDraft).toHaveBeenCalledTimes(1);
  confirm.mockReturnValue(true);
  fireEvent.click(
    screen.getByRole('button', { name: copy.messages.retryDraft })
  );
  await waitFor(() =>
    expect(prepareCampaignCreationDraft).toHaveBeenCalledTimes(2)
  );
  expect(submit).toHaveBeenCalledTimes(1);
  expect(
    jest.mocked(prepareCampaignCreationDraft).mock.calls[1][0].segment.bundleId
  ).toBe(12);
  confirm.mockRestore();
  localStorage.clear();
});
