import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import Sidebar from './Sidebar';

const mockNavigate = jest.fn();
const mockResetCampaign = jest.fn();
let mockAccountType = 'customer';

jest.mock('../hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('../hooks/useLanguage', () => ({
  useLanguage: () => ({ isRTL: false, languageSwitchEnabled: false }),
}));
jest.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ user: { account_type: mockAccountType } }),
}));
jest.mock('../contexts/NavigationContext', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));
jest.mock('../hooks/useCampaign', () => ({
  useCampaign: () => ({ resetCampaign: mockResetCampaign }),
}));

describe('customer sidebar links', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
    mockAccountType = 'customer';
    window.history.replaceState({}, '', '/dashboard');
  });

  it('renders destinations as links and navigates normally on click', () => {
    render(<Sidebar />);
    const expected = [
      ['dashboard.dashboard', '/dashboard'],
      ['dashboard.bundles', '/dashboard/bundles'],
      ['dashboard.targetedSend', '/campaign-creation'],
      ['dashboard.reports', '/dashboard/reports'],
      ['dashboard.wallet', '/dashboard/wallet'],
      ['dashboard.support', '/dashboard/support'],
      ['dashboard.settings', '/dashboard/settings'],
    ];
    expected.forEach(([name, href]) => {
      expect(screen.getByRole('link', { name }).getAttribute('href')).toBe(
        href
      );
    });
    fireEvent.click(screen.getByRole('link', { name: 'dashboard.reports' }));
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard/reports');
    expect(
      screen.getByRole('link', { name: 'dashboard.dashboard' }).className
    ).toContain('bg-primary-100');
  });

  it.each([
    { ctrlKey: true },
    { metaKey: true },
    { shiftKey: true },
    { altKey: true },
    { button: 1 },
  ])('leaves modified and non-primary clicks to the browser: %o', options => {
    render(<Sidebar />);
    const link = screen.getByRole('link', { name: 'dashboard.targetedSend' });
    const event = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      ...options,
    });
    // Prevent jsdom from trying to navigate after checking the React handler.
    const preventNavigation = (e: Event) => e.preventDefault();
    document.addEventListener('click', preventNavigation, { once: true });
    const observe = jest.fn((e: Event) =>
      expect(e.defaultPrevented).toBe(false)
    );
    document.addEventListener('click', observe, { once: true, capture: false });
    // Observe before the document-level navigation prevention.
    document.removeEventListener('click', preventNavigation);
    document.addEventListener('click', preventNavigation, { once: true });
    fireEvent(link, event);
    expect(observe).toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(mockResetCampaign).not.toHaveBeenCalled();
  });

  it('preserves targeted send preparation for ordinary clicks', () => {
    localStorage.setItem(
      'campaign_creation_data',
      JSON.stringify({ level: { campaignTitle: 'Saved' } })
    );
    render(<Sidebar />);
    fireEvent.click(
      screen.getByRole('link', { name: 'dashboard.targetedSend' })
    );
    expect(mockNavigate).toHaveBeenCalledWith('/campaign-creation');
    expect(
      JSON.parse(localStorage.getItem('campaign_creation_data') || '{}')
    ).toEqual({ level: { campaignTitle: 'Saved' } });
    expect(mockResetCampaign).not.toHaveBeenCalled();
  });

  it('shows customer management only for agencies', () => {
    const { rerender } = render(<Sidebar />);
    expect(
      screen.queryByRole('link', {
        name: 'dashboard.customerDiscountManagement',
      })
    ).toBeNull();
    mockAccountType = 'marketing_agency';
    rerender(<Sidebar />);
    expect(
      screen
        .getByRole('link', { name: 'dashboard.customerDiscountManagement' })
        .getAttribute('href')
    ).toBe('/dashboard/customer-management');
  });
});
