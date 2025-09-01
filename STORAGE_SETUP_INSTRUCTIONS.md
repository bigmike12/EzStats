# Storage Setup Instructions

## Issue: RLS Policy Violations on File Upload

The "new row violates row-level security policy" error occurs because Supabase storage buckets need proper RLS policies configured.

## Quick Fix Options

### Option 1: Disable RLS Temporarily (Development Only)

**⚠️ WARNING: Only use this for development/testing. Never in production!**

Run this SQL in your Supabase SQL Editor:

```sql
-- Temporarily disable RLS on storage.objects for development
ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;
```

### Option 2: Apply Proper RLS Policies (Recommended)

Run the migration file in your Supabase SQL Editor:

1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `supabase/migrations/20240101000003_storage_rls_policies.sql`
4. Execute the SQL

### Option 3: Use Supabase CLI (If Docker is Available)

```bash
# Start local Supabase (requires Docker)
supabase start

# Apply the migration
supabase db push

# Or apply specific migration
supabase migration up --include-all
```

## Manual Policy Setup

If the migration doesn't work, manually create these policies in your Supabase SQL Editor:

```sql
-- Enable RLS
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
ALTER TABLE storage.buckets ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to upload to logos bucket
CREATE POLICY "Authenticated users can upload logos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'logos' AND
    auth.role() = 'authenticated'
  );

-- Allow anyone to view logos (public bucket)
CREATE POLICY "Anyone can view logos" ON storage.objects
  FOR SELECT USING (bucket_id = 'logos');

-- Allow users to manage their own uploads
CREATE POLICY "Users can manage own uploads" ON storage.objects
  FOR ALL USING (
    auth.role() = 'authenticated' AND
    owner = auth.uid()
  );

-- Allow viewing public buckets
CREATE POLICY "Public buckets viewable" ON storage.buckets
  FOR SELECT USING (public = true);
```

## Verification

After applying the policies:

1. Test logo upload in your application
2. Check browser console for errors
3. Verify files appear in Supabase Storage dashboard

## Troubleshooting

### Still Getting RLS Errors?

1. **Check Authentication**: Ensure user is properly logged in
2. **Verify Bucket Names**: Confirm bucket names match in code and database
3. **Check Policies**: Ensure policies are created and enabled
4. **Review Logs**: Check Supabase logs for detailed error messages

### Common Issues

- **"Bucket not found"**: Run the bucket setup script first
- **"RLS violation"**: Apply the RLS policies above
- **"Unauthorized"**: Check user authentication status
- **"Invalid file type"**: Verify file type is allowed in bucket config

## Production Deployment

For production:

1. ✅ Apply proper RLS policies (never disable RLS)
2. ✅ Use environment variables for Supabase credentials
3. ✅ Configure proper CORS settings
4. ✅ Set up monitoring and error tracking
5. ✅ Test all upload scenarios thoroughly

---

**Need Help?**

If you continue experiencing issues:

1. Check the browser console for detailed error messages
2. Review Supabase dashboard logs
3. Verify your environment variables are correct
4. Test with a simple file upload first