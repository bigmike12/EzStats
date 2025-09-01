-- Storage RLS Policies for EzStats (Dashboard Version)
-- Copy and paste this into your Supabase SQL Editor
-- This version avoids table ownership issues

-- Drop existing policies if they exist (safe to run multiple times)
DROP POLICY IF EXISTS "Public buckets are viewable by everyone" ON storage.buckets;
DROP POLICY IF EXISTS "Authenticated users can view accessible buckets" ON storage.buckets;
DROP POLICY IF EXISTS "Users can upload own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload logos" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view logos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own logos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own logos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload banners" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view banners" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own banners" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own banners" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own import files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own import files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own import files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own import files" ON storage.objects;
DROP POLICY IF EXISTS "Super admins can manage all storage" ON storage.objects;
DROP POLICY IF EXISTS "Service role can manage all storage" ON storage.objects;

-- Policy for viewing buckets (everyone can see public buckets)
CREATE POLICY "Public buckets are viewable by everyone" ON storage.buckets
  FOR SELECT USING (public = true);

-- Policy for authenticated users to view private buckets they have access to
CREATE POLICY "Authenticated users can view accessible buckets" ON storage.buckets
  FOR SELECT USING (
    auth.role() = 'authenticated' AND (
      public = true OR 
      name IN ('imports') -- Private buckets user has access to
    )
  );

-- AVATARS BUCKET POLICIES
-- Users can upload their own avatars
CREATE POLICY "Users can upload own avatars" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can view all avatars (public bucket)
CREATE POLICY "Anyone can view avatars" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

-- Users can update their own avatars
CREATE POLICY "Users can update own avatars" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'avatars' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can delete their own avatars
CREATE POLICY "Users can delete own avatars" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'avatars' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- LOGOS BUCKET POLICIES
-- Authenticated users can upload logos
CREATE POLICY "Authenticated users can upload logos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'logos' AND
    auth.role() = 'authenticated'
  );

-- Anyone can view logos (public bucket)
CREATE POLICY "Anyone can view logos" ON storage.objects
  FOR SELECT USING (bucket_id = 'logos');

-- Users can update logos they uploaded
CREATE POLICY "Users can update own logos" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'logos' AND
    auth.role() = 'authenticated' AND
    owner = auth.uid()
  );

-- Users can delete logos they uploaded
CREATE POLICY "Users can delete own logos" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'logos' AND
    auth.role() = 'authenticated' AND
    owner = auth.uid()
  );

-- BANNERS BUCKET POLICIES
-- Authenticated users can upload banners
CREATE POLICY "Authenticated users can upload banners" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'banners' AND
    auth.role() = 'authenticated'
  );

-- Anyone can view banners (public bucket)
CREATE POLICY "Anyone can view banners" ON storage.objects
  FOR SELECT USING (bucket_id = 'banners');

-- Users can update banners they uploaded
CREATE POLICY "Users can update own banners" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'banners' AND
    auth.role() = 'authenticated' AND
    owner = auth.uid()
  );

-- Users can delete banners they uploaded
CREATE POLICY "Users can delete own banners" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'banners' AND
    auth.role() = 'authenticated' AND
    owner = auth.uid()
  );

-- IMPORTS BUCKET POLICIES (Private bucket)
-- Users can upload their own import files
CREATE POLICY "Users can upload own import files" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'imports' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can view their own import files
CREATE POLICY "Users can view own import files" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'imports' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can update their own import files
CREATE POLICY "Users can update own import files" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'imports' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can delete their own import files
CREATE POLICY "Users can delete own import files" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'imports' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- ADMIN OVERRIDE POLICIES
-- Service role can manage all storage (for system operations)
CREATE POLICY "Service role can manage all storage" ON storage.objects
  FOR ALL USING (auth.role() = 'service_role');

-- Note: Super admin policy removed because user_roles table doesn't exist yet
-- Add this later when you have a user roles system:
-- CREATE POLICY "Super admins can manage all storage" ON storage.objects
--   FOR ALL USING (
--     EXISTS (
--       SELECT 1 FROM user_roles ur
--       WHERE ur.user_id = auth.uid()
--       AND ur.role = 'super_admin'
--     )
--   );

-- Create helper function for folder name extraction if it doesn't exist
CREATE OR REPLACE FUNCTION storage.foldername(name text)
RETURNS text[]
LANGUAGE sql
AS $$
  SELECT string_to_array(name, '/');
$$;

-- Note: RLS is already enabled on storage.objects and storage.buckets by default in Supabase
-- If you need to enable it manually, uncomment these lines:
-- ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE storage.buckets ENABLE ROW LEVEL SECURITY;