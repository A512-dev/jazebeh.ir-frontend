import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { expect, it, jest } from '@jest/globals';
import BundleDetailPage from './BundleDetailPage';

jest.mock('./bundles/hooks/useBundleDetails', () => ({
  useBundleDetails: () => ({
    bundle: {
      id: 7,
      title: 'Bundle',
      objective: 'Objective',
      target_audience_persona: 'Persona',
      customer_id: 1,
      created_at: '2026-01-01',
      updated_at: '2026-01-01',
    },
    loading: false,
    error: null,
    retry: () => {},
  }),
}));
jest.mock('../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en' }),
}));
jest.mock('../contexts/NavigationContext', () => ({
  useNavigation: () => ({ navigate: () => {} }),
}));
jest.mock('../hooks/useToast', () => ({
  useToast: () => ({ showError: () => {}, showInfo: () => {} }),
}));
jest.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ user: { uuid: 'customer-1' } }),
}));
jest.mock('./bundles/components/BundleDetailHeader', () => () => (
  <div data-testid='detail-header' />
));
jest.mock('./bundles/components/BundleDetailActionBar', () => () => (
  <div data-testid='detail-action-bar' />
));
jest.mock('./bundles/components/BundleEditSection', () => () => (
  <div data-testid='edit-section' />
));
jest.mock('./bundles/components/BundleOverviewSection', () => () => (
  <div data-testid='bundle-information' />
));
jest.mock('./bundles/components/BundleTagEvaluationSection', () => () => (
  <div data-testid='tag-evaluation' />
));
jest.mock('./bundles/components/BundleActionDataSection', () => () => (
  <div data-testid='action-data' />
));
jest.mock('./bundles/components/BundleLinkDetailsSection', () => () => (
  <div data-testid='link-details' />
));
jest.mock('./bundles/components/BundleQuickAccessSection', () => () => (
  <div data-testid='quick-access' />
));

const isBefore = (first: HTMLElement, second: HTMLElement) =>
  Boolean(
    first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING
  );

it('renders Smart Tag Evaluation and Action data above Bundle information', () => {
  render(<BundleDetailPage />);
  const bundleInfo = screen.getByTestId('bundle-information');
  const tagEvaluation = screen.getByTestId('tag-evaluation');
  const actionData = screen.getByTestId('action-data');

  expect(isBefore(tagEvaluation, bundleInfo)).toBe(true);
  expect(isBefore(actionData, bundleInfo)).toBe(true);
  expect(isBefore(tagEvaluation, actionData)).toBe(true);
});
