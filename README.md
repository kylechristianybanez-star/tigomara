# Tigomara

**Every Peso Has a Purpose.**  
*Your Money. Your Goals. Your Future.*

Tigomara is a complete, zero-cost, trilingual (**English**, **Filipino**, **Bisaya**) personal finance management platform built for the Philippines (PHP / ₱) with:
- **Android Native App (`apps/mobile`)** — Expo SDK 58, React Native, Expo Router, SQLite offline-first sync, `expo-notifications`, chunked `expo-secure-store`, and a first-party native **Google ML Kit offline OCR** module (`modules/tigomara-ocr`).
- **Public Website + Full Responsive Web App / PWA (`apps/web`)** — Next.js 16, Tailwind CSS v4, `@supabase/ssr` (`proxy.ts` + `getClaims()`), client-side **Tesseract.js OCR**, responsive across **Android phones, iPhone, iPad, iMac, MacBook, laptops, and desktops** at **₱0** (Apple users install free via Safari *"Add to Home Screen"*).
- **Shared Core (`packages/shared`)** — Pure TypeScript financial engine (integer centavos, all 20 integrity rules), safe recursive-descent calculator parser, Philippine receipt OCR parser, magic-byte file validator, design tokens, and EN/FIL/CEB translations with 14/14 passing Vitest unit tests.
- **Supabase Backend (`supabase/`)** — PostgreSQL 17, 21 normalized tables, 7 atomic transactional RPCs, strict Row Level Security, private `receipts` Storage bucket, and zero Security Advisor lints.
- **Original Branding (`assets/branding/`)** — Editable vector SVGs + generated PNG/ICO app icons, Android adaptive icons, favicons, and PWA icons.
- **Release Binaries (`release/`)** — Signed `Tigomara.apk`, `Tigomara.aab`, and `SHA256SUMS.txt`.

## Quick Commands (Windows PowerShell 5.1)
```powershell
# Brand assets regeneration
npm.cmd run branding:generate

# Shared domain package build & tests
npm.cmd run shared:build
npm.cmd run shared:test

# Web app / PWA dev & production build
npm.cmd run web:dev
npm.cmd run web:build

# Mobile app typecheck
npm.cmd run mobile:typecheck
```

## Documentation Index
- [PRD.md](docs/PRD.md)
- [ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [DATABASE_ERD.md](docs/DATABASE_ERD.md)
- [BRAND_GUIDE.md](docs/BRAND_GUIDE.md)
- [SECURITY_AND_THREAT_MODEL.md](docs/SECURITY_AND_THREAT_MODEL.md)
- [I18N_GUIDE.md](docs/I18N_GUIDE.md)
- [PLAY_STORE_RELEASE.md](docs/PLAY_STORE_RELEASE.md)
- [BACKUP_AND_MAINTENANCE.md](docs/BACKUP_AND_MAINTENANCE.md)
- [VERIFICATION_EVIDENCE.md](docs/VERIFICATION_EVIDENCE.md)
