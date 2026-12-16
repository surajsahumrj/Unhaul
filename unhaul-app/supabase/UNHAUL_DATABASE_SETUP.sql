-- Run this entire script in Supabase SQL Editor. Safe to repeat on the UNHAUL schema.
BEGIN;
GRANT USAGE ON SCHEMA public TO authenticated;
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '' CHECK (length(display_name) <= 32),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
DROP POLICY IF EXISTS profiles_delete_own ON public.profiles;
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));
CREATE POLICY profiles_insert_own ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (id = (SELECT auth.uid()));
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));
CREATE POLICY profiles_delete_own ON public.profiles
  FOR DELETE TO authenticated USING (id = (SELECT auth.uid()));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.create_unhaul_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles(id)
  VALUES (NEW.id)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.create_unhaul_profile() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS unhaul_profile_after_signup ON auth.users;
CREATE TRIGGER unhaul_profile_after_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.create_unhaul_profile();

CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(settings) = 'object'),
  modified_at bigint NOT NULL DEFAULT 0 CHECK (modified_at >= 0),
  writer_id text NOT NULL DEFAULT '' CHECK (length(writer_id) <= 64),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS user_preferences_select_own ON public.user_preferences;
DROP POLICY IF EXISTS user_preferences_insert_own ON public.user_preferences;
DROP POLICY IF EXISTS user_preferences_update_own ON public.user_preferences;
DROP POLICY IF EXISTS user_preferences_delete_own ON public.user_preferences;
CREATE POLICY user_preferences_select_own ON public.user_preferences
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY user_preferences_insert_own ON public.user_preferences
  FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY user_preferences_update_own ON public.user_preferences
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY user_preferences_delete_own ON public.user_preferences
  FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_preferences TO authenticated;

DO $$
DECLARE
  table_name text;
  table_names text[] := ARRAY[
    'categories',
    'motivations',
    'budgets',
    'transactions',
    'pause_cart',
    'pause_photos',
    'reflections',
    'purchase_decisions',
    'receipts',
    'inventory',
    'sustainable_activities',
    'reviews',
    'inventory_uses',
    'challenges',
    'challenge_checkins',
    'local_reminders'
  ];
BEGIN
  FOREACH table_name IN ARRAY table_names LOOP
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS public.%I (
        user_id uuid NOT NULL DEFAULT auth.uid()
          REFERENCES auth.users(id) ON DELETE CASCADE,
        record_id text NOT NULL CHECK (length(record_id) BETWEEN 1 AND 160),
        payload jsonb NOT NULL DEFAULT ''{}''::jsonb
          CHECK (jsonb_typeof(payload) = ''object''),
        modified_at bigint NOT NULL CHECK (modified_at >= 0),
        writer_id text NOT NULL CHECK (length(writer_id) BETWEEN 1 AND 64),
        deleted boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (user_id, record_id)
      )',
      table_name
    );
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', table_name || '_select_own', table_name);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', table_name || '_insert_own', table_name);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', table_name || '_update_own', table_name);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', table_name || '_delete_own', table_name);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()))',
      table_name || '_select_own',
      table_name
    );
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()))',
      table_name || '_insert_own',
      table_name
    );
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()))',
      table_name || '_update_own',
      table_name
    );
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()))',
      table_name || '_delete_own',
      table_name
    );
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', table_name);
    EXECUTE format(
      'CREATE INDEX IF NOT EXISTS %I ON public.%I (user_id, modified_at)',
      table_name || '_modified_at',
      table_name
    );
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.merge_unhaul_record(
  p_entity text,
  p_record_id text,
  p_payload jsonb,
  p_modified_at bigint,
  p_writer_id text,
  p_deleted boolean
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  target_table text;
  affected integer;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;
  target_table := CASE p_entity
    WHEN 'categories' THEN 'categories'
    WHEN 'motivations' THEN 'motivations'
    WHEN 'budgets' THEN 'budgets'
    WHEN 'entries' THEN 'transactions'
    WHEN 'wants' THEN 'pause_cart'
    WHEN 'photos' THEN 'pause_photos'
    WHEN 'reflections' THEN 'reflections'
    WHEN 'decisions' THEN 'purchase_decisions'
    WHEN 'receipts' THEN 'receipts'
    WHEN 'possessions' THEN 'inventory'
    WHEN 'actions' THEN 'sustainable_activities'
    WHEN 'reviews' THEN 'reviews'
    WHEN 'uses' THEN 'inventory_uses'
    WHEN 'challenges' THEN 'challenges'
    WHEN 'checkins' THEN 'challenge_checkins'
    WHEN 'reminders' THEN 'local_reminders'
    ELSE NULL
  END;
  IF target_table IS NULL
     OR p_record_id IS NULL
     OR length(p_record_id) NOT BETWEEN 1 AND 160
     OR p_modified_at IS NULL
     OR p_modified_at < 0
     OR p_writer_id IS NULL
     OR length(p_writer_id) NOT BETWEEN 1 AND 64
     OR p_payload IS NULL
     OR jsonb_typeof(p_payload) <> 'object' THEN
    RAISE EXCEPTION 'Invalid sync record' USING ERRCODE = '22023';
  END IF;

  EXECUTE format(
    'INSERT INTO public.%I AS stored
       (user_id, record_id, payload, modified_at, writer_id, deleted)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (user_id, record_id) DO UPDATE SET
       payload = EXCLUDED.payload,
       modified_at = EXCLUDED.modified_at,
       writer_id = EXCLUDED.writer_id,
       deleted = EXCLUDED.deleted,
       updated_at = now()
     WHERE (stored.modified_at, stored.writer_id)
       < (EXCLUDED.modified_at, EXCLUDED.writer_id)',
    target_table
  )
  USING auth.uid(), p_record_id, p_payload, p_modified_at, p_writer_id, p_deleted;
  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected = 1;
END;
$$;
REVOKE ALL ON FUNCTION public.merge_unhaul_record(text, text, jsonb, bigint, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.merge_unhaul_record(text, text, jsonb, bigint, text, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.merge_unhaul_preferences(
  p_settings jsonb,
  p_modified_at bigint,
  p_writer_id text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  affected integer;
BEGIN
  IF auth.uid() IS NULL
     OR p_settings IS NULL
     OR jsonb_typeof(p_settings) <> 'object'
     OR p_modified_at IS NULL
     OR p_modified_at < 0
     OR p_writer_id IS NULL
     OR length(p_writer_id) NOT BETWEEN 1 AND 64 THEN
    RAISE EXCEPTION 'Invalid preference sync request' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.user_preferences AS stored
    (user_id, settings, modified_at, writer_id)
  VALUES (auth.uid(), p_settings, p_modified_at, p_writer_id)
  ON CONFLICT (user_id) DO UPDATE SET
    settings = EXCLUDED.settings,
    modified_at = EXCLUDED.modified_at,
    writer_id = EXCLUDED.writer_id,
    updated_at = now()
  WHERE (stored.modified_at, stored.writer_id)
    < (EXCLUDED.modified_at, EXCLUDED.writer_id);
  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected = 1;
END;
$$;
REVOKE ALL ON FUNCTION public.merge_unhaul_preferences(jsonb, bigint, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.merge_unhaul_preferences(jsonb, bigint, text) TO authenticated;

INSERT INTO storage.buckets (id, name, public)
VALUES ('unhaul-private-photos', 'unhaul-private-photos', false)
ON CONFLICT (id) DO UPDATE SET public = false;

DROP POLICY IF EXISTS unhaul_private_photos_select_own ON storage.objects;
DROP POLICY IF EXISTS unhaul_private_photos_insert_own ON storage.objects;
DROP POLICY IF EXISTS unhaul_private_photos_update_own ON storage.objects;
DROP POLICY IF EXISTS unhaul_private_photos_delete_own ON storage.objects;
CREATE POLICY unhaul_private_photos_select_own ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'unhaul-private-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
CREATE POLICY unhaul_private_photos_insert_own ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'unhaul-private-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
CREATE POLICY unhaul_private_photos_update_own ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'unhaul-private-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'unhaul-private-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
CREATE POLICY unhaul_private_photos_delete_own ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'unhaul-private-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );


-- Include accounts registered before the signup trigger existed.
INSERT INTO public.profiles (id) SELECT id FROM auth.users ON CONFLICT (id) DO NOTHING;
NOTIFY pgrst, 'reload schema';
COMMIT;
