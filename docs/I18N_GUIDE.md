# Tigomara — Trilingual Internationalization Guide

Supported languages:
- `en` — **English** (fallback language)
- `fil` — **Filipino (Tagalog)**
- `ceb` — **Cebuano (Bisaya)**

## Architecture
- Authoritative dictionaries live in `packages/shared/src/i18n/`: `en.ts`, `fil.ts`, `ceb.ts`, and `index.ts`.
- TypeScript compile-time type `TranslationDictionary = Record<keyof typeof en, string>` enforces **100% key parity** across all three languages.
- Runtime helper `t(lang, key, params)` falls back cleanly to English and never displays raw keys to users.
- Explicit Cebuano/Filipino month and weekday lookup tables in `formatDateLocalized()` guarantee accurate rendering even on Android Hermes engines without `ceb-PH` Intl ICU data.
- `formatCurrencyPHP()` formats amounts in `₱1,234.50` precision across all platforms.
- Selected language persists locally (`localStorage` + cookie on Web; SQLite `app_prefs` on Android) and synchronizes to `user_settings.language` when authenticated.
