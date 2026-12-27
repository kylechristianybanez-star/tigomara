# Tigomara — Backup, Release Key Preservation & Maintenance Guide

## Release Signing Keystore Preservation (CRITICAL)
- Generated outside the repository at: `C:\Users\TUF A15\.tigomara-signing\tigomara-release.jks`
- Properties file: `C:\Users\TUF A15\.tigomara-signing\keystore.properties`
- **NEVER commit `.jks`, `.keystore`, or `keystore.properties` to Git.**
- Back up both files securely to an offline encrypted drive / password manager immediately. Losing the upload/release keystore prevents issuing seamless Android updates under `com.tigomara.app`.

## Database & Storage Backups
1. Users can export a full personal JSON backup anytime via **Account Management → Download Full Data Backup (JSON)** (calls `export_user_financial_data()` RPC).
2. For administrator database backups, run `supabase db dump` against the linked project or enable Supabase scheduled backups.
3. Receipt objects live in the private `receipts` Storage bucket organized by `<user_id>/<filename>`.

## Zero-Cost Deployment & Maintenance
- **Web / PWA (Vercel Hobby — Free):** Import repository with Root Directory `apps/web`, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and deploy.
- **Database (Supabase Free Tier):** Versioned SQL migrations live in `supabase/migrations/`.
- **Android APK/AAB (Local Gradle — Free):**
  ```powershell
  $env:TIGOMARA_KEYSTORE_PROPERTIES = "$env:USERPROFILE\.tigomara-signing\keystore.properties"
  cd apps/mobile/android
  .\gradlew.bat assembleRelease bundleRelease
  ```
- **Secret Rotation:** Rotate Supabase publishable keys independently via Dashboard → Project Settings → API Keys and update `.env` files / Vercel env vars.
