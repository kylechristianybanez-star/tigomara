import type { LanguageCode } from '../types/domain';
import { en, type TranslationDictionary, type TranslationKey } from './en';
import { fil } from './fil';
import { ceb } from './ceb';

export type { TranslationKey, TranslationDictionary };
export { en, fil, ceb };

const DICTS: Record<LanguageCode, TranslationDictionary> = {
  en,
  fil,
  ceb,
};

export const LANGUAGE_OPTIONS: { code: LanguageCode; nativeName: string; englishName: string }[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'fil', nativeName: 'Filipino', englishName: 'Filipino (Tagalog)' },
  { code: 'ceb', nativeName: 'Bisaya', englishName: 'Cebuano (Bisaya)' },
];

export function isValidLanguageCode(val: unknown): val is LanguageCode {
  return val === 'en' || val === 'fil' || val === 'ceb';
}

/**
 * Safe translation lookup with English fallback. Never exposes raw missing keys to users.
 */
export function t(
  lang: LanguageCode,
  key: TranslationKey | string,
  params?: Record<string, string | number>
): string {
  const dict = DICTS[lang] ?? en;
  const raw =
    (dict as Record<string, string>)[key] ??
    (en as Record<string, string>)[key] ??
    '';
  if (!raw) return '';
  if (!params) return raw;
  return raw.replace(/\{(\w+)\}/g, (_match, k: string) =>
    params[k] !== undefined ? String(params[k]) : `{${k}}`
  );
}

const MONTHS: Record<LanguageCode, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  fil: ['Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo', 'Hulyo', 'Agosto', 'Setyembre', 'Oktubre', 'Nobyembre', 'Disyembre'],
  ceb: ['Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo', 'Hulyo', 'Agosto', 'Setyembre', 'Oktubre', 'Nobyembre', 'Disyembre'],
};

const MONTHS_SHORT: Record<LanguageCode, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  fil: ['Ene', 'Peb', 'Mar', 'Abr', 'May', 'Hun', 'Hul', 'Ago', 'Set', 'Okt', 'Nob', 'Dis'],
  ceb: ['Ene', 'Peb', 'Mar', 'Abr', 'May', 'Hun', 'Hul', 'Ago', 'Set', 'Okt', 'Nob', 'Dis'],
};

const WEEKDAYS_SHORT: Record<LanguageCode, string[]> = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  fil: ['Lin', 'Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab'],
  ceb: ['Dom', 'Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab'],
};

export function getMonthNames(lang: LanguageCode): string[] {
  return MONTHS[lang] ?? MONTHS.en;
}

export function getWeekdayShortNames(lang: LanguageCode): string[] {
  return WEEKDAYS_SHORT[lang] ?? WEEKDAYS_SHORT.en;
}

/**
 * Formats a Philippine Peso (₱) value consistently across Hermes (Android) and browsers.
 */
export function formatCurrencyPHP(amount: number, _lang: LanguageCode = 'en', options?: { showSign?: boolean }): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const negative = safe < 0;
  const abs = Math.abs(safe);
  const formatted = abs.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (negative) return `-₱${formatted}`;
  if (options?.showSign && safe > 0) return `+₱${formatted}`;
  return `₱${formatted}`;
}

/**
 * Formats ISO date (`YYYY-MM-DD` or timestamp) using explicit EN/FIL/CEB month names.
 * Avoids broken `ceb-PH` Intl locale support on Android Hermes and older Safari builds.
 */
export function formatDateLocalized(
  dateInput: string | Date,
  lang: LanguageCode = 'en',
  style: 'short' | 'medium' | 'monthYear' = 'medium'
): string {
  let y = 2026;
  let m = 1;
  let d = 1;

  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateInput)) {
    const parts = dateInput.slice(0, 10).split('-').map(Number);
    y = parts[0] || 2026;
    m = parts[1] || 1;
    d = parts[2] || 1;
  } else {
    const dt = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (Number.isNaN(dt.getTime())) return String(dateInput);
    y = dt.getFullYear();
    m = dt.getMonth() + 1;
    d = dt.getDate();
  }

  const mIdx = Math.max(0, Math.min(11, m - 1));
  if (style === 'monthYear') {
    return `${MONTHS[lang][mIdx]} ${y}`;
  }
  if (style === 'short') {
    return `${MONTHS_SHORT[lang][mIdx]} ${d}`;
  }
  return `${MONTHS_SHORT[lang][mIdx]} ${d}, ${y}`;
}

export function translateCategoryName(
  category: { slug?: string | null; name: string },
  lang: LanguageCode
): string {
  if (category.slug) {
    const key = `cat_${category.slug}`;
    const translated = t(lang, key);
    if (translated) return translated;
  }
  return category.name;
}

export function translatePaymentType(typeKey: string, lang: LanguageCode): string {
  return t(lang, `pay_${typeKey}`) || typeKey;
}
