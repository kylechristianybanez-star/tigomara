# Tigomara — Zero-Cost Deployment Guide (Website, Backend & Android)

## 1. Backend — Supabase (Free Tier, Deployed)
- Project: `tigomara` (`xtwfwwuvfdubinubblad`) in `ap-southeast-1`
- URL: `https://xtwfwwuvfdubinubblad.supabase.co`
- All 4 migrations applied (`0001_initial_schema`, `0002_rls_and_storage`, `0003_financial_rpcs_and_triggers`, `0004_fk_covering_indexes`).
- Private Storage bucket `receipts` configured with per-user folder RLS.
- Client apps use ONLY the publishable key (`sb_publishable_...`), never `service_role`.

## 2. Website & Responsive Web App / PWA — Vercel Hobby (Free)
1. Push this Git repository to GitHub (private or public — zero secrets committed).
2. Sign in to [Vercel](https://vercel.com) (Free Hobby Plan).
3. Import the repo with **Root Directory:** `apps/web`.
4. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your Vercel domain)
5. Deploy! Every iPhone, iPad, iMac, MacBook, laptop, desktop, and Android browser user immediately gets the full Tigomara app at **₱0**.

## 3. Android Release APK & AAB — Local Gradle (Free)
```powershell
$env:TIGOMARA_KEYSTORE_PROPERTIES = "$env:USERPROFILE\.tigomara-signing\keystore.properties"
cd apps/mobile/android
.\gradlew.bat assembleRelease bundleRelease
```
Outputs are copied to `release/Tigomara.apk`, `release/Tigomara.aab`, and `apps/web/public/downloads/Tigomara.apk`.
