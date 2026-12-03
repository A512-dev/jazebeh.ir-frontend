import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';
import DynamicBrand from './DynamicBrand';
import LanguageSwitcher from './LanguageSwitcher';
import { headerI18n } from '../locales/header';
import { useTheme } from '../hooks/useTheme';
import { Menu, Moon, Sun, X } from 'lucide-react';
import adminApi from '../services/adminApi';
import { ROUTES } from '../config/routes';

const Header: React.FC = () => {
  const { isRTL, language } = useLanguage();
  const { isAuthenticated, manualLogout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const t = headerI18n[language as keyof typeof headerI18n] || headerI18n.en;

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!mobileMenuRef.current?.contains(event.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    const closeOnNavigation = () => setMobileMenuOpen(false);

    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    window.addEventListener('popstate', closeOnNavigation);
    window.addEventListener('navigation', closeOnNavigation);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('popstate', closeOnNavigation);
      window.removeEventListener('navigation', closeOnNavigation);
    };
  }, [mobileMenuOpen]);

  const handleLogout = () => {
    manualLogout();
  };

  const handleSignIn = () => {
    window.location.href = '/signin';
  };

  const handleDashboard = () => {
    window.location.href = '/dashboard';
  };

  const handleHome = () => {
    window.location.href = adminApi.getAccessToken()
      ? ROUTES.ADMIN_SARDIS.path
      : ROUTES.HOME.path;
  };

  return (
    <header className='bg-white shadow-sm border-b border-gray-200'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-between items-center h-16'>
          {/* Logo and Brand */}
          <div className='flex items-center'>
            <button
              onClick={handleHome}
              className='flex items-center space-x-3 hover:opacity-80 transition-opacity'
            >
              <DynamicBrand />
            </button>
          </div>

          {/* Navigation Links - Only show on homepage when not authenticated */}
          {window.location.pathname === '/' && !isAuthenticated && (
            <nav className='hidden md:flex items-center space-x-8'>
              <a
                href='#features'
                className='text-gray-700 hover:text-primary-600 transition-colors'
              >
                {t.features}
              </a>
              <a
                href='#how-it-works'
                className='text-gray-700 hover:text-primary-600 transition-colors'
              >
                {t.howItWorks}
              </a>
              <a
                href='/pricing'
                className='text-gray-700 hover:text-primary-600 transition-colors'
              >
                {t.pricing}
              </a>
            </nav>
          )}

          {/* Right side - Language switcher and auth buttons */}
          <div className='hidden md:flex items-center gap-3'>
            <button
              onClick={toggleTheme}
              className={`flex items-center rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors ${isRTL ? 'space-x-reverse space-x-2' : 'space-x-2'}`}
              aria-label={t.darkMode}
            >
              {theme === 'dark' ? (
                <Sun className='h-4 w-4' />
              ) : (
                <Moon className='h-4 w-4' />
              )}
              <span>{t.darkMode}</span>
            </button>
            <LanguageSwitcher />

            {isAuthenticated ? (
              <div
                className={`flex items-center ${isRTL ? 'space-x-reverse space-x-3' : 'space-x-3'}`}
              >
                <button
                  onClick={handleDashboard}
                  className='text-gray-700 hover:text-primary-600 transition-colors font-medium'
                >
                  {t.dashboard}
                </button>
                <button onClick={handleLogout} className='btn-secondary'>
                  {t.logout}
                </button>
              </div>
            ) : (
              <div
                className={`flex items-center ${isRTL ? 'space-x-reverse space-x-3' : 'space-x-3'}`}
              >
                <button
                  onClick={handleSignIn}
                  className='text-gray-700 hover:text-primary-600 transition-colors font-medium'
                >
                  {t.signin}
                </button>
                <button
                  onClick={() => (window.location.href = '/signup')}
                  className='btn-primary'
                >
                  {t.signup}
                </button>
              </div>
            )}
          </div>

          <div className='relative md:hidden' ref={mobileMenuRef}>
            <button
              type='button'
              onClick={() => setMobileMenuOpen(open => !open)}
              className='inline-flex h-11 w-11 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100'
              aria-label={
                mobileMenuOpen
                  ? isRTL
                    ? 'بستن منو'
                    : 'Close menu'
                  : isRTL
                    ? 'باز کردن منو'
                    : 'Open menu'
              }
              aria-expanded={mobileMenuOpen}
              aria-controls='mobile-header-menu'
            >
              {mobileMenuOpen ? (
                <X className='h-5 w-5' />
              ) : (
                <Menu className='h-5 w-5' />
              )}
            </button>
            {mobileMenuOpen && (
              <div
                id='mobile-header-menu'
                className={`absolute top-full z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-gray-200 bg-white p-3 shadow-lg ${isRTL ? 'left-0' : 'right-0'}`}
              >
                <div className='flex flex-col gap-2'>
                  <button
                    onClick={() => {
                      toggleTheme();
                      setMobileMenuOpen(false);
                    }}
                    className='flex min-h-11 items-center gap-3 rounded-lg px-3 text-start text-sm text-gray-700 hover:bg-gray-100'
                    aria-label={t.darkMode}
                  >
                    {theme === 'dark' ? (
                      <Sun className='h-4 w-4 shrink-0' />
                    ) : (
                      <Moon className='h-4 w-4 shrink-0' />
                    )}
                    <span>{t.darkMode}</span>
                  </button>
                  <div
                    className='px-2 py-1 [&_button]:min-h-11'
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <LanguageSwitcher />
                  </div>
                  {isAuthenticated ? (
                    <>
                      <button
                        onClick={() => {
                          handleDashboard();
                          setMobileMenuOpen(false);
                        }}
                        className='min-h-11 rounded-lg px-3 text-start text-sm text-gray-700 hover:bg-gray-100'
                      >
                        {t.dashboard}
                      </button>
                      <button
                        onClick={() => {
                          handleLogout();
                          setMobileMenuOpen(false);
                        }}
                        className='btn-secondary min-h-11 w-full'
                      >
                        {t.logout}
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          handleSignIn();
                          setMobileMenuOpen(false);
                        }}
                        className='min-h-11 rounded-lg px-3 text-start text-sm text-gray-700 hover:bg-gray-100'
                      >
                        {t.signin}
                      </button>
                      <button
                        onClick={() => {
                          window.location.href = '/signup';
                          setMobileMenuOpen(false);
                        }}
                        className='btn-primary min-h-11'
                      >
                        {t.signup}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
