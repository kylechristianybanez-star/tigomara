-- Tigomara Migration 0004: Add single-column FK covering indexes flagged by Supabase Performance Advisor
CREATE INDEX IF NOT EXISTS idx_balance_adj_wallet_id ON public.balance_adjustments(wallet_id);
CREATE INDEX IF NOT EXISTS idx_ocr_records_receipt_id ON public.ocr_scan_records(receipt_id);
CREATE INDEX IF NOT EXISTS idx_receipt_items_receipt_id ON public.receipt_items(receipt_id);
CREATE INDEX IF NOT EXISTS idx_savings_contrib_goal_id ON public.savings_contributions(goal_id);
CREATE INDEX IF NOT EXISTS idx_transactions_wallet_id ON public.transactions(wallet_id);
