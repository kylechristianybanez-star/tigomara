# Tigomara — Google Play Store Preparation Guide

**Package ID:** `com.tigomara.app`  
**Version:** `1.0.0` (`versionCode: 1`)  
**Short Description:** Track PHP wallets, budgets, bills & savings with OCR receipts in EN, FIL & Bisaya.  
**Full Description:** Tigomara — Every Peso Has a Purpose. Manage manually tracked GCash, Maya, bank, and cash wallets; log expenses and income; transfer between wallets without distorting totals; track savings goals without double-counting; scan Philippine Peso receipts using on-device Google ML Kit OCR; calculate splits safely; plan bills with local reminders; and switch seamlessly between English, Filipino, and Cebuano (Bisaya). Works offline with SQLite synchronization and protects your records with strict Row Level Security.

## Permissions Rationale
- `CAMERA`: Capture receipt photos strictly when the user opens the Receipt Scanner.
- `POST_NOTIFICATIONS`: Deliver scheduled payment reminder and budget threshold notifications.
- `RECEIVE_BOOT_COMPLETED`: Reschedule local reminder alarms after device restart.
- `VIBRATE`: Notification feedback.
- `INTERNET` / `ACCESS_NETWORK_STATE`: Sync financial records with Supabase and detect offline/online state.
- Explicitly **blocked**: Location, Microphone, Contacts.

## Data Safety Summary (Draft — review legally before publishing)
- Data collected: Email address, optional display name, user-entered financial records, optional receipt photos stored in private encrypted buckets.
- Data shared with third parties: **None.**
- Data encrypted in transit: **Yes (HTTPS/TLS).**
- Account/data deletion available in-app: **Yes** (Account Management).

> Note: Publishing to Google Play requires a one-time \$25 Google Play Console developer account and user authorization. No publishing actions were executed.
