import { MAX_MONETARY_AMOUNT, MAX_RECEIPT_BYTES } from '../constants/defaults';

export interface ValidationResult<T = number> {
  ok: boolean;
  value?: T;
  errorCode?: string;
}

export function validateAmount(
  raw: string | number,
  options: { allowZero?: boolean; allowNegative?: boolean; max?: number } = {}
): ValidationResult<number> {
  const { allowZero = false, allowNegative = false, max = MAX_MONETARY_AMOUNT } = options;
  const num = typeof raw === 'number' ? raw : Number(String(raw).replace(/[,₱\s]/g, ''));

  if (!Number.isFinite(num) || Number.isNaN(num)) {
    return { ok: false, errorCode: 'err_amount_invalid' };
  }
  if (!allowNegative && num < 0) {
    return { ok: false, errorCode: 'err_amount_negative' };
  }
  if (!allowZero && num === 0) {
    return { ok: false, errorCode: 'err_amount_positive' };
  }
  if (Math.abs(num) > max) {
    return { ok: false, errorCode: 'err_amount_max' };
  }
  // Check decimal precision (max 2 decimal places)
  const scaled = Math.round(num * 100);
  if (Math.abs(num * 100 - scaled) > 1e-6) {
    return { ok: false, errorCode: 'err_amount_decimals' };
  }
  return { ok: true, value: scaled / 100 };
}

export function validateEmail(email: string): ValidationResult<string> {
  const trimmed = email.trim().toLowerCase();
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!trimmed || !re.test(trimmed)) {
    return { ok: false, errorCode: 'err_email_invalid' };
  }
  return { ok: true, value: trimmed };
}

export function validatePassword(password: string): ValidationResult<string> {
  if (!password || password.length < 8) {
    return { ok: false, errorCode: 'err_password_short' };
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return { ok: false, errorCode: 'err_password_weak' };
  }
  return { ok: true, value: password };
}

export function validateTransferInput(params: {
  sourceWalletId: string;
  destinationWalletId: string;
  amount: string | number;
  sourceArchived?: boolean;
  destinationArchived?: boolean;
}): ValidationResult<{ amount: number }> {
  if (!params.sourceWalletId || !params.destinationWalletId) {
    return { ok: false, errorCode: 'err_wallet_required' };
  }
  if (params.sourceWalletId === params.destinationWalletId) {
    return { ok: false, errorCode: 'err_transfer_same_wallet' };
  }
  if (params.sourceArchived || params.destinationArchived) {
    return { ok: false, errorCode: 'err_wallet_archived' };
  }
  const amt = validateAmount(params.amount, { allowZero: false, allowNegative: false });
  if (!amt.ok || amt.value === undefined) {
    return { ok: false, errorCode: amt.errorCode };
  }
  return { ok: true, value: { amount: amt.value } };
}

export function validateBalanceAdjustment(params: {
  amountDelta: string | number;
  reason: string;
}): ValidationResult<{ amountDelta: number; reason: string }> {
  const amt = validateAmount(params.amountDelta, { allowZero: false, allowNegative: true });
  if (!amt.ok || amt.value === undefined) {
    return { ok: false, errorCode: amt.errorCode };
  }
  const reason = params.reason.trim();
  if (reason.length < 3) {
    return { ok: false, errorCode: 'err_adjustment_reason_required' };
  }
  return { ok: true, value: { amountDelta: amt.value, reason } };
}

export interface FileByteCheckResult {
  ok: boolean;
  detectedMime?: 'image/jpeg' | 'image/png' | 'image/webp';
  errorCode?: string;
}

/**
 * Validates actual file magic bytes (prevents spoofed executables, HTML, or SVG uploads).
 */
export function validateReceiptFileBytes(
  bytes: Uint8Array,
  declaredMime?: string | null,
  maxBytes: number = MAX_RECEIPT_BYTES
): FileByteCheckResult {
  if (!bytes || bytes.length === 0) {
    return { ok: false, errorCode: 'err_receipt_empty' };
  }
  if (bytes.length > maxBytes) {
    return { ok: false, errorCode: 'err_receipt_too_large' };
  }

  let detected: 'image/jpeg' | 'image/png' | 'image/webp' | undefined;

  // JPEG: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    detected = 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  else if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    detected = 'image/png';
  }
  // WebP: RIFF .... WEBP
  else if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    detected = 'image/webp';
  }

  if (!detected) {
    return { ok: false, errorCode: 'err_receipt_invalid_format' };
  }

  // If caller declared a MIME type, verify it matches JPEG (also allowing jpg alias)
  if (declaredMime) {
    const norm = declaredMime.toLowerCase().replace('image/jpg', 'image/jpeg');
    if (['image/jpeg', 'image/png', 'image/webp'].includes(norm) && norm !== detected) {
      // Allow mismatch only if actual bytes are a valid supported image, return detected MIME
      return { ok: true, detectedMime: detected };
    }
  }

  return { ok: true, detectedMime: detected };
}
