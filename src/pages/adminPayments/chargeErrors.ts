import { AdminPaymentsCopy } from './translations';

const chargeErrors: Record<string, { en: string; fa: string }> = {
  INVALID_REQUEST: { en: 'Invalid request body.', fa: 'درخواست نامعتبر است.' },
  VALIDATION_ERROR: {
    en: 'Please check the entered information.',
    fa: 'لطفاً اطلاعات واردشده را بررسی کنید.',
  },
  MISSING_ADMIN_ID: {
    en: 'Admin authentication is missing. Please sign in again.',
    fa: 'اطلاعات احراز هویت ادمین موجود نیست. لطفاً دوباره وارد شوید.',
  },
  IDEMPOTENCY_KEY_REQUIRED: {
    en: 'The request identifier is missing. Please refresh and try again.',
    fa: 'شناسه درخواست موجود نیست. لطفاً صفحه را تازه‌سازی کرده و دوباره تلاش کنید.',
  },
  CUSTOMER_NOT_FOUND: { en: 'Customer not found.', fa: 'مشتری یافت نشد.' },
  ACCOUNT_INACTIVE: {
    en: 'Customer account is inactive.',
    fa: 'حساب مشتری غیرفعال است.',
  },
  WALLET_NOT_FOUND: {
    en: 'Customer wallet not found.',
    fa: 'کیف پول مشتری یافت نشد.',
  },
  REFERRER_AGENCY_ID_REQUIRED: {
    en: 'Referrer agency ID is required.',
    fa: 'شناسه آژانس معرف الزامی است.',
  },
  AGENCY_DISCOUNT_NOT_FOUND: {
    en: 'Agency discount not found.',
    fa: 'تخفیف آژانس یافت نشد.',
  },
  AMOUNT_TOO_LOW: { en: 'Amount is too low.', fa: 'مبلغ کمتر از حد مجاز است.' },
  TAX_WALLET_NOT_FOUND: {
    en: 'Tax wallet not found.',
    fa: 'کیف پول مالیات یافت نشد.',
  },
  SYSTEM_WALLET_NOT_FOUND: {
    en: 'System wallet not found.',
    fa: 'کیف پول سیستم یافت نشد.',
  },
  BALANCE_SNAPSHOT_NOT_FOUND: {
    en: 'Balance snapshot not found.',
    fa: 'اطلاعات موجودی یافت نشد.',
  },
  TAX_WALLET_BALANCE_SNAPSHOT_NOT_FOUND: {
    en: 'Tax wallet balance snapshot not found.',
    fa: 'اطلاعات موجودی کیف پول مالیات یافت نشد.',
  },
  SYSTEM_WALLET_BALANCE_SNAPSHOT_NOT_FOUND: {
    en: 'System wallet balance snapshot not found.',
    fa: 'اطلاعات موجودی کیف پول سیستم یافت نشد.',
  },
  AGENCY_NOT_FOUND: { en: 'Agency not found.', fa: 'آژانس یافت نشد.' },
  AGENCY_INACTIVE: {
    en: 'Agency account is inactive.',
    fa: 'حساب آژانس غیرفعال است.',
  },
  SHEBA_NUMBER_INVALID: {
    en: 'Agency Sheba number is invalid.',
    fa: 'شماره شبای آژانس نامعتبر است.',
  },
  SYSTEM_USER_NOT_FOUND: {
    en: 'System user not found.',
    fa: 'کاربر سیستم یافت نشد.',
  },
  SYSTEM_USER_SHEBA_NUMBER_NOT_FOUND: {
    en: 'System user Sheba number not found.',
    fa: 'شماره شبای کاربر سیستم یافت نشد.',
  },
  UNAUTHORIZED: {
    en: 'You are not authorized. Please sign in again.',
    fa: 'دسترسی غیرمجاز است. لطفاً دوباره وارد شوید.',
  },
  FORBIDDEN: {
    en: 'You do not have permission for this action.',
    fa: 'شما مجوز انجام این عملیات را ندارید.',
  },
  NETWORK_ERROR: {
    en: 'Network error. Please check your connection.',
    fa: 'خطای شبکه. لطفاً اتصال خود را بررسی کنید.',
  },
  TIMEOUT_ERROR: {
    en: 'The request timed out. Please try again.',
    fa: 'مهلت درخواست به پایان رسید. لطفاً دوباره تلاش کنید.',
  },
};

export function getAdminChargeError(
  code: string | undefined,
  language: string,
  copy: AdminPaymentsCopy,
  fallback: string
): string {
  if (code === 'AMOUNT_NOT_MULTIPLE') return copy.errors.amountNotMultiple;
  const translated = code ? chargeErrors[code] : undefined;
  return translated ? translated[language === 'fa' ? 'fa' : 'en'] : fallback;
}
