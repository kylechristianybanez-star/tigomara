# Tigomara — Product Requirements Document (PRD)

**Product Name:** Tigomara  
**Tagline:** *Every Peso Has a Purpose.*  
**Supporting Message:** *Your Money. Your Goals. Your Future.*  
**Primary Market:** Philippines (PHP / ₱)  
**Brand Origin:** Coined brand name inspired by the Bisaya word *"tigom"* (to save, gather, and set money aside). Not a traditional dictionary word.

## Goals & Zero-Cost Mandate
Deliver a complete, secure, trilingual personal finance management product accessible at **₱0** across every major device:
- **Android phones/tablets:** Installable signed Release APK (`release/Tigomara.apk`) and AAB (`release/Tigomara.aab`).
- **iPhone, iPad, iMac, MacBook, Windows laptop, desktop:** Full responsive Next.js 16 Web App & PWA installable via Safari *"Add to Home Screen"* / Chrome *"Install App"* with **zero** Apple App Store developer fee.

## User Roles
- **Guest:** Public website, features, FAQ, privacy policy, terms, contact, registration/login, APK download.
- **Registered User:** Strict ownership of own wallets, expenses, income, transfers, savings, budgets, reports, receipts, reminders, expected incomes, recurring schedules, calculator history, notifications, settings, data export, and self-service data wipe.
- **System Administrator:** Technical infrastructure monitoring only; NO automatic unrestricted read access to private user financial records (RLS enforced).

## Acceptance Criteria Summary
1. Original vector logo & brand identity across app icon, splash, adaptive icon, favicon, PWA icons, website, and docs.
2. Idiomatic English (`en`), Filipino (`fil`), and Cebuano/Bisaya (`ceb`) with runtime switching, persistence, and English fallback.
3. Exact financial invariants (20 mandatory rules enforced in `@tigomara/shared` and PostgreSQL transactional RPCs).
4. Real OCR receipt scanning (on-device Google ML Kit `16.0.1` on Android; client-side Tesseract.js on Web/iPhone).
5. Real safe expression calculator (zero `eval()` / `Function()`).
6. Financial calendar, payment reminders with device notifications, expected income separation, and 30-day estimate forecast.
7. Offline-first SQLite queue (Android) & IndexedDB queue (Web) with idempotency keys.
8. Strict Supabase RLS + private `receipts` Storage bucket + magic-byte upload validation.
