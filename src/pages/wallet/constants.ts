export const MIN_GATEWAY_CHARGE = 10_000;
export const MIN_DEPOSIT_CHARGE = 1_000_000;
// Gateway payments are capped at 2,200,000,000 Toman including the 10% tax,
// which is 2,000,000,000 Toman before tax.
export const MAX_GATEWAY_CHARGE = 2_000_000_000;
// Deposit receipt submissions are capped at 8,800,000,000 Toman including the
// 10% tax, which is 8,000,000,000 Toman before tax.
export const MAX_DEPOSIT_CHARGE = 8_000_000_000;
export const WALLET_CHARGE_STEP = 10_000;
export const DEPOSIT_CHARGE_STEP = 100_000;
