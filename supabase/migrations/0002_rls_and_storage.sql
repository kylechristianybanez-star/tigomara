-- Tigomara Database Schema Migration 0002: Strict Row Level Security & Private Storage
-- Zero cross-user access; NO deprecated auth.role(); NO user_metadata auth checks.

-- Revoke public/anon access to all private financial tables
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  -- Standard owner CRUD tables (SELECT, INSERT, UPDATE with CHECK, DELETE)
  FOREACH tbl IN ARRAY ARRAY[
    'user_profiles','user_settings','wallets','categories','receipts','receipt_items',
    'ocr_scan_records','recurring_schedules','payment_reminders','expected_incomes',
    'transactions','transfers','savings_goals','savings_contributions','budgets',
    'calendar_events','notifications','calculation_history','sync_metadata'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated;', tbl);

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', tbl || '_select_own', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);',
      tbl || '_select_own', tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', tbl || '_insert_own', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);',
      tbl || '_insert_own', tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', tbl || '_update_own', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);',
      tbl || '_update_own', tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', tbl || '_delete_own', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);',
      tbl || '_delete_own', tbl
    );
  END LOOP;

  -- Append-only financial audit tables (NO client UPDATE or DELETE to preserve history)
  FOREACH tbl IN ARRAY ARRAY['balance_adjustments', 'audit_logs'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('GRANT SELECT, INSERT ON public.%I TO authenticated;', tbl);

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', tbl || '_select_own', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);',
      tbl || '_select_own', tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', tbl || '_insert_own', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);',
      tbl || '_insert_own', tbl
    );
  END LOOP;
END;
$$;

-- Private Receipts Storage Bucket (max 10 MB, JPEG/PNG/WebP only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'receipts',
  'receipts',
  false,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Strict per-user folder RLS on storage.objects: <user_id>/<filename>
DROP POLICY IF EXISTS "receipts_select_own_folder" ON storage.objects;
CREATE POLICY "receipts_select_own_folder"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'receipts'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

DROP POLICY IF EXISTS "receipts_insert_own_folder" ON storage.objects;
CREATE POLICY "receipts_insert_own_folder"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'receipts'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

DROP POLICY IF EXISTS "receipts_update_own_folder" ON storage.objects;
CREATE POLICY "receipts_update_own_folder"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'receipts'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
)
WITH CHECK (
  bucket_id = 'receipts'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

DROP POLICY IF EXISTS "receipts_delete_own_folder" ON storage.objects;
CREATE POLICY "receipts_delete_own_folder"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'receipts'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);
