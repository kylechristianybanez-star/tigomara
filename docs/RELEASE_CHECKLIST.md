# Tigomara — Release Checklist

## Pre-Release
- [x] Original Tigomara vector logo and brand assets generated (`assets/branding/`).
- [x] English (`en`), Filipino (`fil`), and Cebuano/Bisaya (`ceb`) translations at 100% key parity.
- [x] `packages/shared` built and unit-tested (14/14 passing).
- [x] Live Supabase PostgreSQL 17 project provisioned with 4 versioned migrations.
- [x] Security Advisor returned `0` lints; live RLS negative-path suite passed.
- [x] Private `receipts` Storage bucket configured with per-user folder RLS and magic-byte client validation.
- [x] External Android release keystore created outside Git repository.
- [x] `apps/web` TypeScript typecheck & production build passed (25/25 routes).
- [x] `apps/mobile` TypeScript typecheck passed (`tsc --noEmit` exit 0).
- [x] Signed `release/Tigomara.apk` and `release/Tigomara.aab` built and verified via `apksigner` / `aapt2`.
- [x] `apps/web` rebuilt with `/downloads/Tigomara.apk` and HTTP/SSR probed (HTTP 200).
- [x] Repo-wide secret scan confirmed zero committed credentials or keystores.
- [ ] Physical Android device / emulator smoke test (blocked: 0 ADB devices attached).
- [ ] Vercel Hobby production deployment connected to GitHub repo (requires user Vercel login).
- [ ] Google Play Store submission (requires user \$25 Play Console account & legal sign-off).
