# Tigomara — Database ERD & Schema Documentation

**Project Ref:** `xtwfwwuvfdubinubblad` (Region: `ap-southeast-1`, Postgres 17)

```mermaid
erDiagram
  USER_PROFILES ||--|| USER_SETTINGS : configures
  USER_PROFILES ||--o{ WALLETS : owns
  USER_PROFILES ||--o{ CATEGORIES : owns
  USER_PROFILES ||--o{ TRANSACTIONS : records
  USER_PROFILES ||--o{ TRANSFERS : executes
  USER_PROFILES ||--o{ SAVINGS_GOALS : tracks
  SAVINGS_GOALS ||--o{ SAVINGS_CONTRIBUTIONS : logs
  WALLETS ||--o{ TRANSACTIONS : holds
  WALLETS ||--o{ BALANCE_ADJUSTMENTS : audits
  WALLETS ||--o{ TRANSFERS : moves
  CATEGORIES ||--o{ TRANSACTIONS : classifies
  CATEGORIES ||--o{ BUDGETS : scopes
  RECEIPTS ||--o{ RECEIPT_ITEMS : breaks_down
  RECEIPTS ||--o{ TRANSACTIONS : links
  RECEIPTS ||--o{ OCR_SCAN_RECORDS : records
  PAYMENT_REMINDERS ||--o| TRANSACTIONS : confirms_once
  EXPECTED_INCOMES ||--o| TRANSACTIONS : confirms_once
  RECURRING_SCHEDULES ||--o{ PAYMENT_REMINDERS : schedules
```

## Migrations (`supabase/migrations/`)
1. `0001_initial_schema.sql`: 21 normalized tables, `NUMERIC(14,2)`, UUID PKs, partial unique indexes (`uq_transactions_payment_reminder_once`, `uq_transactions_expected_income_once`), check constraints, and `updated_at` triggers.
2. `0002_rls_and_storage.sql`: `REVOKE ALL` from `anon`, `ENABLE ROW LEVEL SECURITY` on every `public` table, `TO authenticated` + `(select auth.uid()) = user_id`, `USING` + `WITH CHECK` on updates, append-only `balance_adjustments`/`audit_logs`, and private `receipts` Storage bucket (`public = false`, 10 MB, JPEG/PNG/WebP) with per-user folder RLS.
3. `0003_financial_rpcs_and_triggers.sql`: `handle_new_user()` trigger (16 default PH categories, ₱0 starting state) + 7 `SECURITY INVOKER` atomic RPCs (`create_wallet_transfer`, `mark_payment_reminder_paid`, `confirm_expected_income`, `record_balance_adjustment`, `save_receipt_with_expenses`, `export_user_financial_data`, `delete_my_account_data`).
4. `0004_fk_covering_indexes.sql`: 5 single-column FK covering indexes resolving every Supabase Performance Advisor `unindexed_foreign_keys` notice.
