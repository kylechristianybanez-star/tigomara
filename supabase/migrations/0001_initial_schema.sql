-- Tigomara Database Schema Migration 0001: Normalized Personal Finance Schema
-- Precision: NUMERIC(14,2) for all Philippine Peso (PHP) monetary amounts
-- Primary Keys: UUID with gen_random_uuid()

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger for automatic updated_at timestamps
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- 1. User Profiles
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2. User Settings
CREATE TABLE IF NOT EXISTS public.user_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'fil', 'ceb')),
  theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
  currency TEXT NOT NULL DEFAULT 'PHP' CHECK (currency = 'PHP'),
  default_wallet_id UUID,
  notifications_enabled BOOLEAN NOT NULL DEFAULT true,
  budget_alerts_enabled BOOLEAN NOT NULL DEFAULT true,
  reminder_lead_days INT[] NOT NULL DEFAULT ARRAY[7, 3, 1, 0],
  onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 3. Wallets & E-Wallets (manually tracked; never stores banking credentials)
CREATE TABLE IF NOT EXISTS public.wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 80),
  template_key TEXT NOT NULL DEFAULT 'custom' CHECK (template_key IN (
    'gcash','maya','gotyme','seabank','bpi','bdo','unionbank','coinsph','cash','custom'
  )),
  wallet_type TEXT NOT NULL DEFAULT 'general' CHECK (wallet_type IN ('general', 'ewallet', 'bank', 'cash', 'savings')),
  opening_balance NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (opening_balance BETWEEN -999999999.99 AND 999999999.99),
  color TEXT NOT NULL DEFAULT '#D4AF63',
  icon TEXT NOT NULL DEFAULT 'wallet',
  is_default BOOLEAN NOT NULL DEFAULT false,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  idempotency_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, idempotency_key)
);

ALTER TABLE public.user_settings
  DROP CONSTRAINT IF EXISTS fk_user_settings_default_wallet;
ALTER TABLE public.user_settings
  ADD CONSTRAINT fk_user_settings_default_wallet
  FOREIGN KEY (default_wallet_id) REFERENCES public.wallets(id) ON DELETE SET NULL;

-- 4. Categories (Expense & Income)
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug TEXT,
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 60),
  kind TEXT NOT NULL CHECK (kind IN ('expense', 'income')),
  icon TEXT NOT NULL DEFAULT 'tag',
  color TEXT NOT NULL DEFAULT '#8C6A3E',
  is_system BOOLEAN NOT NULL DEFAULT false,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, kind, name)
);

-- 5. Receipts (private metadata linked to Storage object paths)
CREATE TABLE IF NOT EXISTS public.receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  storage_path TEXT,
  file_mime TEXT CHECK (file_mime IN ('image/jpeg', 'image/png', 'image/webp')),
  file_size_bytes INT CHECK (file_size_bytes IS NULL OR file_size_bytes BETWEEN 1 AND 10485760),
  merchant_name TEXT,
  merchant_address TEXT,
  receipt_number TEXT,
  receipt_date DATE,
  receipt_time TEXT,
  subtotal NUMERIC(14,2) CHECK (subtotal IS NULL OR subtotal >= 0),
  discount NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (discount >= 0),
  tax NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (tax >= 0),
  total_amount NUMERIC(14,2) CHECK (total_amount IS NULL OR total_amount >= 0),
  payment_method TEXT,
  expense_mode TEXT NOT NULL DEFAULT 'total' CHECK (expense_mode IN ('total', 'itemized')),
  confidence_score NUMERIC(4,3) CHECK (confidence_score IS NULL OR (confidence_score >= 0 AND confidence_score <= 1)),
  fingerprint TEXT,
  raw_ocr_text TEXT,
  idempotency_key TEXT,
  is_deleted BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, idempotency_key)
);

-- 6. Receipt Line Items
CREATE TABLE IF NOT EXISTS public.receipt_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receipt_id UUID NOT NULL REFERENCES public.receipts(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 160),
  quantity NUMERIC(10,3) NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price NUMERIC(14,2) NOT NULL CHECK (unit_price >= 0),
  line_total NUMERIC(14,2) NOT NULL CHECK (line_total >= 0),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 7. OCR Scan Records
CREATE TABLE IF NOT EXISTS public.ocr_scan_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receipt_id UUID REFERENCES public.receipts(id) ON DELETE SET NULL,
  engine TEXT NOT NULL CHECK (engine IN ('mlkit_android', 'tesseract_web', 'manual')),
  processing_ms INT CHECK (processing_ms IS NULL OR processing_ms >= 0),
  overall_confidence NUMERIC(4,3) CHECK (overall_confidence IS NULL OR (overall_confidence >= 0 AND overall_confidence <= 1)),
  warnings TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'confirmed', 'discarded')),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 8. Recurring Schedules
CREATE TABLE IF NOT EXISTS public.recurring_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 100),
  schedule_kind TEXT NOT NULL CHECK (schedule_kind IN ('expense', 'income', 'payment', 'savings')),
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0 AND amount <= 999999999.99),
  wallet_id UUID REFERENCES public.wallets(id) ON DELETE SET NULL,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom')),
  interval_days INT CHECK (interval_days IS NULL OR interval_days BETWEEN 1 AND 3650),
  start_date DATE NOT NULL,
  end_date DATE,
  next_due_date DATE NOT NULL,
  anchor_day INT CHECK (anchor_day IS NULL OR anchor_day BETWEEN 1 AND 31),
  last_generated_date DATE,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  idempotency_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, idempotency_key)
);

-- 9. Payment Reminders
CREATE TABLE IF NOT EXISTS public.payment_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  payment_type TEXT NOT NULL DEFAULT 'custom' CHECK (payment_type IN (
    'electricity','water','internet','rent','tuition','loans',
    'installments','credit_cards','subscriptions','insurance','custom'
  )),
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0 AND amount <= 999999999.99),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  preferred_wallet_id UUID REFERENCES public.wallets(id) ON DELETE SET NULL,
  due_date DATE NOT NULL,
  recurrence TEXT NOT NULL DEFAULT 'none' CHECK (recurrence IN ('none','daily','weekly','monthly','quarterly','yearly')),
  reminder_offsets_days INT[] NOT NULL DEFAULT ARRAY[7, 3, 1, 0],
  custom_reminder_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'paid', 'cancelled')),
  paid_at TIMESTAMPTZ,
  paid_amount NUMERIC(14,2) CHECK (paid_amount IS NULL OR paid_amount > 0),
  paid_wallet_id UUID REFERENCES public.wallets(id) ON DELETE SET NULL,
  recurring_schedule_id UUID REFERENCES public.recurring_schedules(id) ON DELETE SET NULL,
  notes TEXT,
  idempotency_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, idempotency_key)
);

-- 10. Expected Incomes (never included in actual wallet balances)
CREATE TABLE IF NOT EXISTS public.expected_incomes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 120),
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0 AND amount <= 999999999.99),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  destination_wallet_id UUID REFERENCES public.wallets(id) ON DELETE SET NULL,
  expected_date DATE NOT NULL,
  recurrence TEXT NOT NULL DEFAULT 'none' CHECK (recurrence IN ('none','daily','weekly','monthly','quarterly','yearly')),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'confirmed', 'cancelled')),
  confirmed_at TIMESTAMPTZ,
  recurring_schedule_id UUID REFERENCES public.recurring_schedules(id) ON DELETE SET NULL,
  notes TEXT,
  idempotency_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, idempotency_key)
);

-- 11. Transactions (Confirmed Expenses & Confirmed Income ONLY)
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE RESTRICT,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  kind TEXT NOT NULL CHECK (kind IN ('expense', 'income')),
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0 AND amount <= 999999999.99),
  description TEXT NOT NULL CHECK (char_length(trim(description)) BETWEEN 1 AND 200),
  notes TEXT,
  tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  receipt_id UUID REFERENCES public.receipts(id) ON DELETE SET NULL,
  receipt_item_id UUID REFERENCES public.receipt_items(id) ON DELETE SET NULL,
  payment_reminder_id UUID REFERENCES public.payment_reminders(id) ON DELETE SET NULL,
  expected_income_id UUID REFERENCES public.expected_incomes(id) ON DELETE SET NULL,
  recurring_schedule_id UUID REFERENCES public.recurring_schedules(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'archived', 'reversed')),
  idempotency_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, idempotency_key)
);

-- Enforce Rule 16: At most ONE confirmed expense per payment reminder
CREATE UNIQUE INDEX IF NOT EXISTS uq_transactions_payment_reminder_once
  ON public.transactions(payment_reminder_id)
  WHERE payment_reminder_id IS NOT NULL AND status = 'confirmed';

-- Enforce no duplicate confirmation of expected income
CREATE UNIQUE INDEX IF NOT EXISTS uq_transactions_expected_income_once
  ON public.transactions(expected_income_id)
  WHERE expected_income_id IS NOT NULL AND status = 'confirmed';

-- 12. Transfers Between Wallets (never income or expense)
CREATE TABLE IF NOT EXISTS public.transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE RESTRICT,
  destination_wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE RESTRICT,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0 AND amount <= 999999999.99),
  description TEXT NOT NULL DEFAULT 'Wallet transfer' CHECK (char_length(trim(description)) <= 200),
  notes TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'reversed')),
  idempotency_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT chk_transfer_diff_wallets CHECK (source_wallet_id <> destination_wallet_id),
  UNIQUE (user_id, idempotency_key)
);

-- 13. Savings Goals
CREATE TABLE IF NOT EXISTS public.savings_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 100),
  description TEXT,
  target_amount NUMERIC(14,2) NOT NULL CHECK (target_amount > 0 AND target_amount <= 999999999.99),
  target_date DATE,
  icon TEXT NOT NULL DEFAULT 'target',
  color TEXT NOT NULL DEFAULT '#D4AF63',
  allocation_mode TEXT NOT NULL DEFAULT 'wallet_allocation' CHECK (allocation_mode IN ('wallet_allocation', 'dedicated_wallet')),
  dedicated_wallet_id UUID REFERENCES public.wallets(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
  idempotency_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, idempotency_key)
);

-- 14. Savings Contributions & Withdrawals (never creates new money)
CREATE TABLE IF NOT EXISTS public.savings_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_id UUID NOT NULL REFERENCES public.savings_goals(id) ON DELETE CASCADE,
  wallet_id UUID REFERENCES public.wallets(id) ON DELETE SET NULL,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('contribution', 'withdrawal')),
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0 AND amount <= 999999999.99),
  notes TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  idempotency_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, idempotency_key)
);

-- 15. Balance Adjustments (requires reason + audit trail)
CREATE TABLE IF NOT EXISTS public.balance_adjustments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE RESTRICT,
  amount_delta NUMERIC(14,2) NOT NULL CHECK (amount_delta <> 0 AND amount_delta BETWEEN -999999999.99 AND 999999999.99),
  reason TEXT NOT NULL CHECK (char_length(trim(reason)) >= 3 AND char_length(trim(reason)) <= 240),
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  idempotency_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, idempotency_key)
);

-- 16. Budgets (Overall or Category-specific)
CREATE TABLE IF NOT EXISTS public.budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 100),
  category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE,
  period TEXT NOT NULL DEFAULT 'monthly' CHECK (period IN ('weekly', 'monthly', 'yearly')),
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0 AND amount <= 999999999.99),
  year_month TEXT NOT NULL CHECK (year_month ~ '^[0-9]{4}-[0-9]{2}$'),
  alert_threshold_80 BOOLEAN NOT NULL DEFAULT true,
  alert_threshold_100 BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 17. Custom Calendar Events
CREATE TABLE IF NOT EXISTS public.calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 120),
  event_date DATE NOT NULL,
  event_time TEXT,
  event_type TEXT NOT NULL DEFAULT 'custom' CHECK (event_type IN ('custom', 'reminder', 'goal_milestone', 'financial_review')),
  amount NUMERIC(14,2) CHECK (amount IS NULL OR amount >= 0),
  notes TEXT,
  related_entity_type TEXT,
  related_entity_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 18. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('payment_reminder', 'budget_alert', 'sync_alert', 'system', 'goal')),
  is_read BOOLEAN NOT NULL DEFAULT false,
  related_entity_type TEXT,
  related_entity_id UUID,
  scheduled_for TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 19. Calculation History (never affects financial balances)
CREATE TABLE IF NOT EXISTS public.calculation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  expression TEXT NOT NULL CHECK (char_length(expression) <= 240),
  result NUMERIC(18,6) NOT NULL,
  label TEXT,
  used_as TEXT CHECK (used_as IS NULL OR used_as IN ('expense','income','savings','opening_balance','adjustment','transfer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 20. Audit Logs (sensitive financial operations)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 21. Sync Metadata
CREATE TABLE IF NOT EXISTS public.sync_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_id TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('android', 'ios', 'web')),
  last_synced_at TIMESTAMPTZ,
  pending_count INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, device_id)
);

-- Covering & Foreign Key Indexes (query performance + advisor cleanliness)
CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON public.wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_user_settings_default_wallet ON public.user_settings(default_wallet_id);
CREATE INDEX IF NOT EXISTS idx_categories_user_kind ON public.categories(user_id, kind);
CREATE INDEX IF NOT EXISTS idx_transactions_user_occurred ON public.transactions(user_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_user_wallet ON public.transactions(user_id, wallet_id);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON public.transactions(category_id);
CREATE INDEX IF NOT EXISTS idx_transactions_receipt ON public.transactions(receipt_id);
CREATE INDEX IF NOT EXISTS idx_transactions_receipt_item ON public.transactions(receipt_item_id);
CREATE INDEX IF NOT EXISTS idx_transactions_recurring ON public.transactions(recurring_schedule_id);
CREATE INDEX IF NOT EXISTS idx_transfers_user_occurred ON public.transfers(user_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_transfers_source_wallet ON public.transfers(source_wallet_id);
CREATE INDEX IF NOT EXISTS idx_transfers_dest_wallet ON public.transfers(destination_wallet_id);
CREATE INDEX IF NOT EXISTS idx_savings_goals_user ON public.savings_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_savings_goals_wallet ON public.savings_goals(dedicated_wallet_id);
CREATE INDEX IF NOT EXISTS idx_savings_contrib_user_goal ON public.savings_contributions(user_id, goal_id);
CREATE INDEX IF NOT EXISTS idx_savings_contrib_wallet ON public.savings_contributions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_balance_adj_user_wallet ON public.balance_adjustments(user_id, wallet_id);
CREATE INDEX IF NOT EXISTS idx_budgets_user_month ON public.budgets(user_id, year_month);
CREATE INDEX IF NOT EXISTS idx_budgets_category ON public.budgets(category_id);
CREATE INDEX IF NOT EXISTS idx_recurring_user_next ON public.recurring_schedules(user_id, next_due_date);
CREATE INDEX IF NOT EXISTS idx_recurring_wallet ON public.recurring_schedules(wallet_id);
CREATE INDEX IF NOT EXISTS idx_recurring_category ON public.recurring_schedules(category_id);
CREATE INDEX IF NOT EXISTS idx_reminders_user_due ON public.payment_reminders(user_id, due_date);
CREATE INDEX IF NOT EXISTS idx_reminders_category ON public.payment_reminders(category_id);
CREATE INDEX IF NOT EXISTS idx_reminders_pref_wallet ON public.payment_reminders(preferred_wallet_id);
CREATE INDEX IF NOT EXISTS idx_reminders_paid_wallet ON public.payment_reminders(paid_wallet_id);
CREATE INDEX IF NOT EXISTS idx_reminders_recurring ON public.payment_reminders(recurring_schedule_id);
CREATE INDEX IF NOT EXISTS idx_expected_income_user_date ON public.expected_incomes(user_id, expected_date);
CREATE INDEX IF NOT EXISTS idx_expected_income_category ON public.expected_incomes(category_id);
CREATE INDEX IF NOT EXISTS idx_expected_income_wallet ON public.expected_incomes(destination_wallet_id);
CREATE INDEX IF NOT EXISTS idx_expected_income_recurring ON public.expected_incomes(recurring_schedule_id);
CREATE INDEX IF NOT EXISTS idx_calendar_user_date ON public.calendar_events(user_id, event_date);
CREATE INDEX IF NOT EXISTS idx_receipts_user_date ON public.receipts(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_receipts_fingerprint ON public.receipts(user_id, fingerprint) WHERE fingerprint IS NOT NULL AND is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_receipt_items_user_receipt ON public.receipt_items(user_id, receipt_id);
CREATE INDEX IF NOT EXISTS idx_receipt_items_category ON public.receipt_items(category_id);
CREATE INDEX IF NOT EXISTS idx_ocr_records_user_receipt ON public.ocr_scan_records(user_id, receipt_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_calc_history_user_created ON public.calculation_history(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_created ON public.audit_logs(user_id, created_at DESC);

-- Attach updated_at triggers
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'user_profiles','user_settings','wallets','categories','receipts','receipt_items',
    'ocr_scan_records','recurring_schedules','payment_reminders','expected_incomes',
    'transactions','transfers','savings_goals','savings_contributions','budgets',
    'calendar_events','sync_metadata'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();', tbl, tbl);
  END LOOP;
END;
$$;
