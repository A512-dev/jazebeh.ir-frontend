import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { beforeEach, expect, it, jest } from '@jest/globals';
import CreateBundlePage from './CreateBundlePage';
import { useCreateBundleForm } from './bundles/hooks/useCreateBundleForm';
import { getBundlesCopy } from './bundles/translations';

const mockNavigate = jest.fn();

jest.mock('./bundles/hooks/useCreateBundleForm');
jest.mock('../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en' }),
}));
jest.mock('../contexts/NavigationContext', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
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

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  mockNavigate.mockClear();
});

it('redirects to the new bundle detail page after saving', async () => {
  const submit = jest
    .fn<Promise<any>, []>()
    .mockResolvedValue({ bundle_id: 42 });
  jest.mocked(useCreateBundleForm).mockReturnValue({
    values: { insertLink: false, link: '', shortLinkDomain: null },
    errors: {},
    submitError: null,
    submitting: false,
    setFieldValue: jest.fn(),
    submit,
  } as any);
  const copy = getBundlesCopy('en');
  render(<CreateBundlePage />);
  fireEvent.click(
    screen.getByRole('button', { name: copy.createPage.actions.save })
  );
  await waitFor(() =>
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard/bundles/detail?id=42')
  );
  expect(submit).toHaveBeenCalledTimes(1);
});
