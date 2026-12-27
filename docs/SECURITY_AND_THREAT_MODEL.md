# Tigomara — Security, Threat Model & Verification

## Threat Controls
- **Broken Access Control / IDOR:** Every `public` table enforces PostgreSQL RLS using `TO authenticated` and `(select auth.uid()) = user_id` with `WITH CHECK` on `UPDATE`. `anon` role is explicitly revoked from all private tables.
- **Duplicate Financial Operations:** Partial unique indexes enforce at most one confirmed expense per payment reminder and one confirmed income per expected income; mutations accept client-generated `idempotency_key`.
- **Unsafe Code Execution:** Financial calculator uses a pure recursive-descent parser — zero `eval()` or `Function()`.
- **Malicious File Uploads:** Receipt images are validated via actual **magic bytes** (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF....WEBP`) before upload into the private `receipts` Storage bucket (`public = false`, max 10 MB).
- **Secret Exposure:** No `service_role` keys, signing keystores (`.jks`/`.keystore`), or passwords are stored in the repository. Android signing reads exclusively from external `TIGOMARA_KEYSTORE_PROPERTIES`.
- **Token Storage on Android:** Supabase session tokens are encrypted and chunked into ≤1800-byte keys inside `expo-secure-store` (`WHEN_UNLOCKED`).
- **Bank Privacy:** Wallets are strictly manual records; zero bank passwords, PINs, or OTPs are ever requested or stored.

## Verified Security Results
- **Supabase Security Advisor:** `0` lints / warnings.
- **Live Postgres RLS & Negative-Path Suite:** `RLS_AND_RPC_SUITE_PASSED` (verified User B blocked from SELECT/UPDATE/DELETE/transfer on User A records, `user_id` reassignment blocked via `WITH CHECK`, same-wallet transfer blocked, short adjustment reason blocked, double-payment prevented, 16 default categories trigger verified).
