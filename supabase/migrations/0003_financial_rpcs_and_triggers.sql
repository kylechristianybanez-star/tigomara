-- Tigomara Database Schema Migration 0003: Transactional Financial RPCs & Signup Trigger
-- All client-callable financial RPCs are SECURITY INVOKER so Postgres RLS always applies!

-- Trigger: Provision profile, settings, and default PH categories on new auth user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, user_id, email, full_name)
  VALUES (
    NEW.id,
    NEW.id,
    NEW.email,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), '')
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_settings (user_id, language, theme, currency)
  VALUES (NEW.id, 'en', 'system', 'PHP')
  ON CONFLICT (user_id) DO NOTHING;

  -- Default Expense Categories (10)
  INSERT INTO public.categories (user_id, slug, name, kind, icon, color, is_system)
  VALUES
    (NEW.id, 'food', 'Food', 'expense', 'utensils', '#D97706', true),
    (NEW.id, 'transportation', 'Transportation', 'expense', 'car', '#2563EB', true),
    (NEW.id, 'school', 'School', 'expense', 'graduation-cap', '#7C3AED', true),
    (NEW.id, 'shopping', 'Shopping', 'expense', 'shopping-bag', '#DB2777', true),
    (NEW.id, 'bills', 'Bills', 'expense', 'receipt', '#DC2626', true),
    (NEW.id, 'entertainment', 'Entertainment', 'expense', 'film', '#9333EA', true),
    (NEW.id, 'health', 'Health', 'expense', 'heart-pulse', '#059669', true),
    (NEW.id, 'personal_care', 'Personal Care', 'expense', 'sparkles', '#0891B2', true),
    (NEW.id, 'groceries', 'Groceries', 'expense', 'shopping-cart', '#16A34A', true),
    (NEW.id, 'others', 'Others', 'expense', 'more-horizontal', '#64748B', true),
    -- Default Income Sources (6)
    (NEW.id, 'salary', 'Salary', 'income', 'briefcase', '#15803D', true),
    (NEW.id, 'allowance', 'Allowance', 'income', 'hand-coins', '#0284C7', true),
    (NEW.id, 'freelance', 'Freelance', 'income', 'laptop', '#7C3AED', true),
    (NEW.id, 'business', 'Business', 'income', 'store', '#B45309', true),
    (NEW.id, 'gifts', 'Gifts', 'income', 'gift', '#DB2777', true),
    (NEW.id, 'other', 'Other', 'income', 'plus-circle', '#64748B', true)
  ON CONFLICT (user_id, kind, name) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RPC 1: Atomic Wallet-to-Wallet Transfer (idempotent, never income/expense)
CREATE OR REPLACE FUNCTION public.create_wallet_transfer(
  p_source_wallet_id UUID,
  p_destination_wallet_id UUID,
  p_amount NUMERIC(14,2),
  p_description TEXT DEFAULT 'Wallet transfer',
  p_notes TEXT DEFAULT NULL,
  p_occurred_at TIMESTAMPTZ DEFAULT timezone('utc', now()),
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS public.transfers
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_src public.wallets;
  v_dst public.wallets;
  v_existing public.transfers;
  v_row public.transfers;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'AUTHENTICATION_REQUIRED';
  END IF;
  IF p_source_wallet_id = p_destination_wallet_id THEN
    RAISE EXCEPTION 'SAME_WALLET_TRANSFER';
  END IF;
  IF p_amount IS NULL OR p_amount <= 0 OR p_amount > 999999999.99 THEN
    RAISE EXCEPTION 'INVALID_AMOUNT';
  END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT * INTO v_existing FROM public.transfers
    WHERE user_id = v_uid AND idempotency_key = p_idempotency_key;
    IF FOUND THEN
      RETURN v_existing;
    END IF;
  END IF;

  SELECT * INTO v_src FROM public.wallets WHERE id = p_source_wallet_id AND user_id = v_uid AND is_archived = false FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'SOURCE_WALLET_INVALID'; END IF;

  SELECT * INTO v_dst FROM public.wallets WHERE id = p_destination_wallet_id AND user_id = v_uid AND is_archived = false FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'DESTINATION_WALLET_INVALID'; END IF;

  INSERT INTO public.transfers (
    user_id, source_wallet_id, destination_wallet_id, amount, description, notes, occurred_at, status, idempotency_key
  ) VALUES (
    v_uid, p_source_wallet_id, p_destination_wallet_id, round(p_amount, 2),
    COALESCE(NULLIF(trim(p_description), ''), 'Wallet transfer'), p_notes,
    COALESCE(p_occurred_at, timezone('utc', now())), 'confirmed', p_idempotency_key
  )
  RETURNING * INTO v_row;

  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, metadata)
  VALUES (v_uid, 'transfer_created', 'transfer', v_row.id,
    jsonb_build_object('source_wallet_id', p_source_wallet_id, 'destination_wallet_id', p_destination_wallet_id, 'amount', round(p_amount, 2)));

  RETURN v_row;
END;
$$;

-- RPC 2: Mark Payment Reminder Paid (creates EXACTLY ONE confirmed expense atomically)
CREATE OR REPLACE FUNCTION public.mark_payment_reminder_paid(
  p_reminder_id UUID,
  p_wallet_id UUID,
  p_actual_amount NUMERIC(14,2),
  p_paid_at TIMESTAMPTZ DEFAULT timezone('utc', now()),
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_rem public.payment_reminders;
  v_wallet public.wallets;
  v_tx public.transactions;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'AUTHENTICATION_REQUIRED'; END IF;
  IF p_actual_amount IS NULL OR p_actual_amount <= 0 OR p_actual_amount > 999999999.99 THEN
    RAISE EXCEPTION 'INVALID_AMOUNT';
  END IF;

  SELECT * INTO v_rem FROM public.payment_reminders WHERE id = p_reminder_id AND user_id = v_uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'REMINDER_NOT_FOUND'; END IF;

  IF v_rem.status = 'paid' THEN
    SELECT * INTO v_tx FROM public.transactions
    WHERE payment_reminder_id = p_reminder_id AND user_id = v_uid AND status = 'confirmed' LIMIT 1;
    RETURN jsonb_build_object('reminder', to_jsonb(v_rem), 'transaction', to_jsonb(v_tx), 'duplicate_prevented', true);
  END IF;

  IF v_rem.status = 'cancelled' THEN RAISE EXCEPTION 'REMINDER_CANCELLED'; END IF;

  SELECT * INTO v_wallet FROM public.wallets WHERE id = p_wallet_id AND user_id = v_uid AND is_archived = false;
  IF NOT FOUND THEN RAISE EXCEPTION 'WALLET_INVALID'; END IF;

  INSERT INTO public.transactions (
    user_id, wallet_id, category_id, kind, amount, description, notes, occurred_at,
    payment_reminder_id, recurring_schedule_id, status, idempotency_key
  ) VALUES (
    v_uid, p_wallet_id, v_rem.category_id, 'expense', round(p_actual_amount, 2),
    v_rem.name, v_rem.notes, COALESCE(p_paid_at, timezone('utc', now())),
    v_rem.id, v_rem.recurring_schedule_id, 'confirmed', p_idempotency_key
  )
  RETURNING * INTO v_tx;

  UPDATE public.payment_reminders
  SET status = 'paid',
      paid_at = COALESCE(p_paid_at, timezone('utc', now())),
      paid_amount = round(p_actual_amount, 2),
      paid_wallet_id = p_wallet_id
  WHERE id = v_rem.id AND user_id = v_uid
  RETURNING * INTO v_rem;

  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, metadata)
  VALUES (v_uid, 'reminder_marked_paid', 'payment_reminder', v_rem.id,
    jsonb_build_object('transaction_id', v_tx.id, 'wallet_id', p_wallet_id, 'amount', round(p_actual_amount, 2)));

  RETURN jsonb_build_object('reminder', to_jsonb(v_rem), 'transaction', to_jsonb(v_tx), 'duplicate_prevented', false);
END;
$$;

-- RPC 3: Confirm Expected Income (creates EXACTLY ONE confirmed income atomically)
CREATE OR REPLACE FUNCTION public.confirm_expected_income(
  p_expected_income_id UUID,
  p_wallet_id UUID,
  p_actual_amount NUMERIC(14,2),
  p_occurred_at TIMESTAMPTZ DEFAULT timezone('utc', now()),
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_exp public.expected_incomes;
  v_wallet public.wallets;
  v_tx public.transactions;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'AUTHENTICATION_REQUIRED'; END IF;
  IF p_actual_amount IS NULL OR p_actual_amount <= 0 OR p_actual_amount > 999999999.99 THEN
    RAISE EXCEPTION 'INVALID_AMOUNT';
  END IF;

  SELECT * INTO v_exp FROM public.expected_incomes WHERE id = p_expected_income_id AND user_id = v_uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'EXPECTED_INCOME_NOT_FOUND'; END IF;

  IF v_exp.status = 'confirmed' THEN
    SELECT * INTO v_tx FROM public.transactions
    WHERE expected_income_id = p_expected_income_id AND user_id = v_uid AND status = 'confirmed' LIMIT 1;
    RETURN jsonb_build_object('expected_income', to_jsonb(v_exp), 'transaction', to_jsonb(v_tx), 'duplicate_prevented', true);
  END IF;

  SELECT * INTO v_wallet FROM public.wallets WHERE id = p_wallet_id AND user_id = v_uid AND is_archived = false;
  IF NOT FOUND THEN RAISE EXCEPTION 'WALLET_INVALID'; END IF;

  INSERT INTO public.transactions (
    user_id, wallet_id, category_id, kind, amount, description, notes, occurred_at,
    expected_income_id, recurring_schedule_id, status, idempotency_key
  ) VALUES (
    v_uid, p_wallet_id, v_exp.category_id, 'income', round(p_actual_amount, 2),
    v_exp.title, v_exp.notes, COALESCE(p_occurred_at, timezone('utc', now())),
    v_exp.id, v_exp.recurring_schedule_id, 'confirmed', p_idempotency_key
  )
  RETURNING * INTO v_tx;

  UPDATE public.expected_incomes
  SET status = 'confirmed',
      confirmed_at = COALESCE(p_occurred_at, timezone('utc', now()))
  WHERE id = v_exp.id AND user_id = v_uid
  RETURNING * INTO v_exp;

  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, metadata)
  VALUES (v_uid, 'expected_income_confirmed', 'expected_income', v_exp.id,
    jsonb_build_object('transaction_id', v_tx.id, 'wallet_id', p_wallet_id, 'amount', round(p_actual_amount, 2)));

  RETURN jsonb_build_object('expected_income', to_jsonb(v_exp), 'transaction', to_jsonb(v_tx), 'duplicate_prevented', false);
END;
$$;

-- RPC 4: Audited Balance Adjustment (requires reason >= 3 chars)
CREATE OR REPLACE FUNCTION public.record_balance_adjustment(
  p_wallet_id UUID,
  p_amount_delta NUMERIC(14,2),
  p_reason TEXT,
  p_occurred_at TIMESTAMPTZ DEFAULT timezone('utc', now()),
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS public.balance_adjustments
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_wallet public.wallets;
  v_adj public.balance_adjustments;
  v_reason TEXT := trim(COALESCE(p_reason, ''));
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'AUTHENTICATION_REQUIRED'; END IF;
  IF p_amount_delta IS NULL OR p_amount_delta = 0 OR abs(p_amount_delta) > 999999999.99 THEN
    RAISE EXCEPTION 'INVALID_AMOUNT';
  END IF;
  IF char_length(v_reason) < 3 THEN
    RAISE EXCEPTION 'REASON_REQUIRED';
  END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT * INTO v_adj FROM public.balance_adjustments
    WHERE user_id = v_uid AND idempotency_key = p_idempotency_key;
    IF FOUND THEN RETURN v_adj; END IF;
  END IF;

  SELECT * INTO v_wallet FROM public.wallets WHERE id = p_wallet_id AND user_id = v_uid;
  IF NOT FOUND THEN RAISE EXCEPTION 'WALLET_INVALID'; END IF;

  INSERT INTO public.balance_adjustments (user_id, wallet_id, amount_delta, reason, occurred_at, idempotency_key)
  VALUES (v_uid, p_wallet_id, round(p_amount_delta, 2), v_reason, COALESCE(p_occurred_at, timezone('utc', now())), p_idempotency_key)
  RETURNING * INTO v_adj;

  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, metadata)
  VALUES (v_uid, 'balance_adjusted', 'balance_adjustment', v_adj.id,
    jsonb_build_object('wallet_id', p_wallet_id, 'amount_delta', round(p_amount_delta, 2), 'reason', v_reason));

  RETURN v_adj;
END;
$$;

-- RPC 5: Save Receipt + Reconciled Expense(s) Atomically (Rule 18: no double counting!)
CREATE OR REPLACE FUNCTION public.save_receipt_with_expenses(
  p_receipt JSONB,
  p_items JSONB,
  p_wallet_id UUID,
  p_category_id UUID DEFAULT NULL,
  p_occurred_at TIMESTAMPTZ DEFAULT timezone('utc', now()),
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_mode TEXT := COALESCE(p_receipt->>'expense_mode', 'total');
  v_total NUMERIC(14,2) := round(COALESCE((p_receipt->>'total_amount')::NUMERIC, 0), 2);
  v_discount NUMERIC(14,2) := round(COALESCE((p_receipt->>'discount')::NUMERIC, 0), 2);
  v_tax NUMERIC(14,2) := round(COALESCE((p_receipt->>'tax')::NUMERIC, 0), 2);
  v_items_sum NUMERIC(14,2) := 0;
  v_receipt public.receipts;
  v_item JSONB;
  v_rec_item public.receipt_items;
  v_tx_ids UUID[] := ARRAY[]::UUID[];
  v_tx public.transactions;
  v_idx INT := 0;
  v_wallet public.wallets;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'AUTHENTICATION_REQUIRED'; END IF;
  IF v_mode NOT IN ('total', 'itemized') THEN RAISE EXCEPTION 'INVALID_EXPENSE_MODE'; END IF;
  IF v_total <= 0 THEN RAISE EXCEPTION 'INVALID_AMOUNT'; END IF;

  SELECT * INTO v_wallet FROM public.wallets WHERE id = p_wallet_id AND user_id = v_uid AND is_archived = false;
  IF NOT FOUND THEN RAISE EXCEPTION 'WALLET_INVALID'; END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT * INTO v_receipt FROM public.receipts
    WHERE user_id = v_uid AND idempotency_key = p_idempotency_key;
    IF FOUND THEN
      RETURN jsonb_build_object('receipt', to_jsonb(v_receipt), 'duplicate_prevented', true);
    END IF;
  END IF;

  IF v_mode = 'itemized' THEN
    IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
      RAISE EXCEPTION 'RECEIPT_ITEMS_REQUIRED';
    END IF;
    SELECT COALESCE(sum(round((el->>'line_total')::NUMERIC, 2)), 0)
      INTO v_items_sum
      FROM jsonb_array_elements(p_items) AS el;
    IF abs((v_items_sum - v_discount + v_tax) - v_total) > 0.05 AND abs(v_items_sum - v_total) > 0.05 THEN
      RAISE EXCEPTION 'RECEIPT_TOTAL_MISMATCH';
    END IF;
  END IF;

  INSERT INTO public.receipts (
    user_id, storage_path, file_mime, file_size_bytes, merchant_name, merchant_address,
    receipt_number, receipt_date, receipt_time, subtotal, discount, tax, total_amount,
    payment_method, expense_mode, confidence_score, fingerprint, raw_ocr_text, idempotency_key
  ) VALUES (
    v_uid,
    p_receipt->>'storage_path',
    NULLIF(p_receipt->>'file_mime', ''),
    NULLIF(p_receipt->>'file_size_bytes', '')::INT,
    NULLIF(trim(COALESCE(p_receipt->>'merchant_name', '')), ''),
    NULLIF(trim(COALESCE(p_receipt->>'merchant_address', '')), ''),
    NULLIF(trim(COALESCE(p_receipt->>'receipt_number', '')), ''),
    NULLIF(p_receipt->>'receipt_date', '')::DATE,
    NULLIF(p_receipt->>'receipt_time', ''),
    NULLIF(p_receipt->>'subtotal', '')::NUMERIC,
    v_discount,
    v_tax,
    v_total,
    NULLIF(p_receipt->>'payment_method', ''),
    v_mode,
    NULLIF(p_receipt->>'confidence_score', '')::NUMERIC,
    NULLIF(p_receipt->>'fingerprint', ''),
    p_receipt->>'raw_ocr_text',
    p_idempotency_key
  )
  RETURNING * INTO v_receipt;

  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
      v_idx := v_idx + 1;
      INSERT INTO public.receipt_items (
        user_id, receipt_id, name, quantity, unit_price, line_total, category_id, sort_order
      ) VALUES (
        v_uid, v_receipt.id,
        COALESCE(NULLIF(trim(v_item->>'name'), ''), 'Item'),
        COALESCE((v_item->>'quantity')::NUMERIC, 1),
        round(COALESCE((v_item->>'unit_price')::NUMERIC, 0), 2),
        round(COALESCE((v_item->>'line_total')::NUMERIC, 0), 2),
        COALESCE(NULLIF(v_item->>'category_id', '')::UUID, p_category_id),
        v_idx
      )
      RETURNING * INTO v_rec_item;

      IF v_mode = 'itemized' AND v_rec_item.line_total > 0 THEN
        INSERT INTO public.transactions (
          user_id, wallet_id, category_id, kind, amount, description, notes,
          occurred_at, receipt_id, receipt_item_id, status
        ) VALUES (
          v_uid, p_wallet_id, v_rec_item.category_id, 'expense', v_rec_item.line_total,
          left(COALESCE(v_receipt.merchant_name, 'Receipt') || ' — ' || v_rec_item.name, 200),
          'Itemized receipt expense',
          COALESCE(p_occurred_at, timezone('utc', now())), v_receipt.id, v_rec_item.id, 'confirmed'
        )
        RETURNING * INTO v_tx;
        v_tx_ids := array_append(v_tx_ids, v_tx.id);
      END IF;
    END LOOP;
  END IF;

  -- One Total Expense mode (never also created when itemized!)
  IF v_mode = 'total' THEN
    INSERT INTO public.transactions (
      user_id, wallet_id, category_id, kind, amount, description, notes,
      occurred_at, receipt_id, status
    ) VALUES (
      v_uid, p_wallet_id, p_category_id, 'expense', v_total,
      left(COALESCE(v_receipt.merchant_name, 'Receipt Expense'), 200),
      CASE WHEN v_receipt.receipt_number IS NOT NULL THEN 'OR/SI: ' || v_receipt.receipt_number ELSE NULL END,
      COALESCE(p_occurred_at, timezone('utc', now())), v_receipt.id, 'confirmed'
    )
    RETURNING * INTO v_tx;
    v_tx_ids := array_append(v_tx_ids, v_tx.id);
  END IF;

  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, metadata)
  VALUES (v_uid, 'receipt_confirmed', 'receipt', v_receipt.id,
    jsonb_build_object('mode', v_mode, 'total_amount', v_total, 'transaction_count', array_length(v_tx_ids, 1)));

  RETURN jsonb_build_object('receipt', to_jsonb(v_receipt), 'transaction_ids', to_jsonb(v_tx_ids), 'duplicate_prevented', false);
END;
$$;

-- RPC 6: Full User Data Export (authenticated user's own rows only)
CREATE OR REPLACE FUNCTION public.export_user_financial_data()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'AUTHENTICATION_REQUIRED'; END IF;
  RETURN jsonb_build_object(
    'exported_at', timezone('utc', now()),
    'app', 'Tigomara',
    'currency', 'PHP',
    'profile', (SELECT to_jsonb(p) FROM public.user_profiles p WHERE p.user_id = v_uid),
    'settings', (SELECT to_jsonb(s) FROM public.user_settings s WHERE s.user_id = v_uid),
    'wallets', COALESCE((SELECT jsonb_agg(to_jsonb(w)) FROM public.wallets w WHERE w.user_id = v_uid), '[]'::JSONB),
    'categories', COALESCE((SELECT jsonb_agg(to_jsonb(c)) FROM public.categories c WHERE c.user_id = v_uid), '[]'::JSONB),
    'transactions', COALESCE((SELECT jsonb_agg(to_jsonb(t)) FROM public.transactions t WHERE t.user_id = v_uid), '[]'::JSONB),
    'transfers', COALESCE((SELECT jsonb_agg(to_jsonb(tr)) FROM public.transfers tr WHERE tr.user_id = v_uid), '[]'::JSONB),
    'savings_goals', COALESCE((SELECT jsonb_agg(to_jsonb(g)) FROM public.savings_goals g WHERE g.user_id = v_uid), '[]'::JSONB),
    'savings_contributions', COALESCE((SELECT jsonb_agg(to_jsonb(sc)) FROM public.savings_contributions sc WHERE sc.user_id = v_uid), '[]'::JSONB),
    'balance_adjustments', COALESCE((SELECT jsonb_agg(to_jsonb(ba)) FROM public.balance_adjustments ba WHERE ba.user_id = v_uid), '[]'::JSONB),
    'budgets', COALESCE((SELECT jsonb_agg(to_jsonb(b)) FROM public.budgets b WHERE b.user_id = v_uid), '[]'::JSONB),
    'recurring_schedules', COALESCE((SELECT jsonb_agg(to_jsonb(r)) FROM public.recurring_schedules r WHERE r.user_id = v_uid), '[]'::JSONB),
    'payment_reminders', COALESCE((SELECT jsonb_agg(to_jsonb(pr)) FROM public.payment_reminders pr WHERE pr.user_id = v_uid), '[]'::JSONB),
    'expected_incomes', COALESCE((SELECT jsonb_agg(to_jsonb(ei)) FROM public.expected_incomes ei WHERE ei.user_id = v_uid), '[]'::JSONB),
    'calendar_events', COALESCE((SELECT jsonb_agg(to_jsonb(ce)) FROM public.calendar_events ce WHERE ce.user_id = v_uid), '[]'::JSONB),
    'receipts', COALESCE((SELECT jsonb_agg(to_jsonb(rc)) FROM public.receipts rc WHERE rc.user_id = v_uid), '[]'::JSONB),
    'receipt_items', COALESCE((SELECT jsonb_agg(to_jsonb(ri)) FROM public.receipt_items ri WHERE ri.user_id = v_uid), '[]'::JSONB)
  );
END;
$$;

-- RPC 7: Self-Service Account Financial Data Wipe (user can delete their own records)
CREATE OR REPLACE FUNCTION public.delete_my_account_data()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'AUTHENTICATION_REQUIRED'; END IF;
  DELETE FROM public.calculation_history WHERE user_id = v_uid;
  DELETE FROM public.notifications WHERE user_id = v_uid;
  DELETE FROM public.calendar_events WHERE user_id = v_uid;
  DELETE FROM public.ocr_scan_records WHERE user_id = v_uid;
  DELETE FROM public.transactions WHERE user_id = v_uid;
  DELETE FROM public.receipt_items WHERE user_id = v_uid;
  DELETE FROM public.receipts WHERE user_id = v_uid;
  DELETE FROM public.transfers WHERE user_id = v_uid;
  DELETE FROM public.savings_contributions WHERE user_id = v_uid;
  DELETE FROM public.savings_goals WHERE user_id = v_uid;
  DELETE FROM public.budgets WHERE user_id = v_uid;
  DELETE FROM public.payment_reminders WHERE user_id = v_uid;
  DELETE FROM public.expected_incomes WHERE user_id = v_uid;
  DELETE FROM public.recurring_schedules WHERE user_id = v_uid;
  DELETE FROM public.sync_metadata WHERE user_id = v_uid;
  UPDATE public.user_settings SET default_wallet_id = NULL WHERE user_id = v_uid;
  DELETE FROM public.wallets WHERE user_id = v_uid;
  DELETE FROM public.categories WHERE user_id = v_uid;
  RETURN jsonb_build_object('deleted', true, 'user_id', v_uid);
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_wallet_transfer(UUID, UUID, NUMERIC, TEXT, TEXT, TIMESTAMPTZ, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_payment_reminder_paid(UUID, UUID, NUMERIC, TIMESTAMPTZ, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_expected_income(UUID, UUID, NUMERIC, TIMESTAMPTZ, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_balance_adjustment(UUID, NUMERIC, TEXT, TIMESTAMPTZ, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.save_receipt_with_expenses(JSONB, JSONB, UUID, UUID, TIMESTAMPTZ, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.export_user_financial_data() TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_my_account_data() TO authenticated;
