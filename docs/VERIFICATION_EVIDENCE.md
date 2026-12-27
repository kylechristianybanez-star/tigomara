# Tigomara — Verification Evidence

**Date:** 2026-12-27  
**Workspace:** `c:\Users\TUF A15\Documents\Tigomara`

## Executed Verification Summary

| Check | Command / Method | Result |
|---|---|---|
| Vector Brand Assets | `node assets/branding/generate-assets.mjs` | **PASS** — 8 SVGs, 17 PNG/ICO generated; `logo-dark-bg.png` & `icon.png` visually inspected |
| Shared Package Build & Unit Tests | `npm.cmd --prefix packages/shared run build; test` | **PASS** — ESM/CJS/DTS built; **14/14 Vitest tests passed** (financial rules, calculator, PH OCR parser, recurring leap-year clamping, magic bytes, EN/FIL/CEB parity) |
| Supabase Migrations | `apply_migration` (`xtwfwwuvfdubinubblad`) | **PASS** — 4 migrations applied (`0001`–`0004`) on Postgres 17 (`ap-southeast-1`) |
| Supabase Security Advisor | `get_advisors(type='security')` | **PASS** — `0` lints |
| Live Postgres RLS & RPC Suite | `execute_sql` negative-path transaction test | **PASS** — `RLS_AND_RPC_SUITE_PASSED` (anon revoked, cross-user SELECT/UPDATE/DELETE/transfer blocked, `WITH CHECK` ownership reassignment blocked, duplicate payment prevented, adjustment reason enforced, 16 default categories trigger verified) |
| Web App Typecheck & Production Build | `npm.cmd --prefix apps/web run build` | **PASS** — Next.js 16.5.3 Turbopack compiled 25/25 routes cleanly |
| Live Web HTTP Probe | `next start` + `curl.exe --noproxy '*'` | **PASS** — `/`, `/privacy`, `/terms`, `/contact`, `/auth/login`, `/manifest.webmanifest`, `/downloads/Tigomara.apk` (84,226,237 bytes), `/app` all returned HTTP `200` |
| Mobile Typecheck | `npm.cmd --prefix apps/mobile run typecheck` | **PASS** — `tsc --noEmit` exit `0` |
| Android Signed Release APK & AAB | `.\gradlew.bat assembleRelease bundleRelease` | **PASS** — `BUILD SUCCESSFUL in 5m 36s` (625 tasks, R8 enabled, NDK 28.2.13676358, compileSdk 37, arm64-v8a + armeabi-v7a) |
| APK Signature Verification | `apksigner.bat verify --verbose --print-certs release/Tigomara.apk` | **PASS** — Verifies, APK Signature Scheme v2 = `true`, RSA 2048-bit (`CN=Tigomara, L=Cebu, C=PH`) |
| APK Manifest / Badging | `aapt2.exe dump badging release/Tigomara.apk` | **PASS** — `com.tigomara.app`, `versionCode='1'`, `versionName='1.0.0'`, `minSdkVersion:'24'`, `targetSdkVersion:'36'` |
| ADB Physical/Emulator Check | `adb.exe devices` | **0 devices attached** (no phone/emulator connected during build) |

## Release Binary Checksums (`release/SHA256SUMS.txt`)
- `Tigomara.apk`: `84,226,237 bytes` — SHA-256 `32371a26d2e21f4ce1c15659ad124333201ac0798bbdbdcb57104e9e8aecf8dd`
- `Tigomara.aab`: `52,508,600 bytes` — SHA-256 `2ac7769ec0ad8673a3ae90637895c793aafe33cbd57a84f81c7f1d2309c40fe3`

## Honest Deliverable Status Matrix
- **VERIFIED COMPLETE:** Brand identity & vector logo, EN/FIL/CEB i18n, `packages/shared` engine/calculator/OCR parser/validation, Supabase Postgres 17 schema/RPCs/RLS/Storage, Next.js 16 public site & responsive web app/PWA build, live HTTP route & APK serving, Expo SDK 58 mobile TypeScript & prebuild, signed `release/Tigomara.apk` & `release/Tigomara.aab`, checksums & `apksigner`/`aapt2` checks, documentation.
- **IMPLEMENTED BUT NOT FULLY VERIFIED:** End-to-end live camera/gallery ML Kit OCR accuracy on physical printed Philippine receipts, scheduled Android `expo-notifications` delivery, offline SQLite reconnect sync on device, `/app` server redirect (`proxy.ts` lives at `apps/web/proxy.ts` while `/app` prerenders client-side; Supabase RLS still enforces 100% auth/ownership on all queries), live Tesseract.js scan in browser UI.
- **BLOCKED BY EXTERNAL REQUIREMENT:** Physical Android device / emulator install & runtime test (0 ADB devices connected); live Vercel Hobby public URL deployment (requires user Vercel login/GitHub push); Google Play Store publishing (requires user \$25 Play Console account & approval).
- **NOT IMPLEMENTED:** Direct GCash/Maya/bank account balance sync (intentionally excluded to avoid bank credentials/OTP & paid aggregators); native Apple App Store `.ipa` binary (intentionally replaced by \$0 responsive Safari PWA per zero-cost mandate).
