# Tigomara — Known Limitations & Roadmap

- **Manual Wallet Records:** Tigomara does NOT automatically connect to GCash, Maya, GoTyme, SeaBank, BPI, BDO, UnionBank, or Coins.ph balances. This preserves user privacy and avoids paid open-banking aggregator fees or collecting banking passwords/OTPs.
- **No Apple App Store Binary:** To honor the strict **zero-cost** constraint (avoiding the \$99/year Apple Developer Program fee), iPhone, iPad, and iMac users access Tigomara via the full responsive Next.js 16 Web App & installable Safari PWA (`/app`), sharing the exact same Supabase backend as Android.
- **Web OCR Offline Requirement:** Android uses bundled on-device Google ML Kit OCR (works offline immediately). Web/iPhone uses client-side Tesseract.js, which downloads its WASM language data on first scan.
- **Physical Android Device Testing:** Check `docs/VERIFICATION_EVIDENCE.md` for live ADB device attachment status during build verification.
- **Domain Support Email:** `support@tigomara.app` on `/contact` is a placeholder — replace with your actual inbox before public launch.
- **Auth Email Verification:** Configure a custom SMTP provider in Supabase before high-volume public signups so verification and password-reset emails deliver reliably beyond Supabase Free Tier's built-in sender limits.
