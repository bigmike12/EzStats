#!/usr/bin/env node

/**
 * Storage Buckets Setup Script for EzStats
 * 
 * This script creates the required Supabase storage buckets for image uploads.
 */

const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  console.log('\nPlease ensure you have:');
  console.log('- NEXT_PUBLIC_SUPABASE_URL');
  console.log('- SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const REQUIRED_BUCKETS = [
  {
    name: 'avatars',
    public: true,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    fileSizeLimit: 2097152, // 2MB
    description: 'User and player avatar images'
  },
  {
    name: 'logos',
    public: true,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
    fileSizeLimit: 5242880, // 5MB
    description: 'Organization, league, and team logos'
  },
  {
    name: 'banners',
    public: true,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    fileSizeLimit: 10485760, // 10MB
    description: 'Organization and league banner images'
  },
  {
    name: 'imports',
    public: false,
    allowedMimeTypes: ['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/json'],
    fileSizeLimit: 52428800, // 50MB
    description: 'Data import files'
  }
];

async function createBucket(bucketConfig) {
  const { name, public: isPublic, allowedMimeTypes, fileSizeLimit, description } = bucketConfig;
  
  console.log(`📁 Creating bucket: ${name}`);
  
  try {
    // Create the bucket
    const { data, error } = await supabase.storage.createBucket(name, {
      public: isPublic,
      allowedMimeTypes,
      fileSizeLimit
    });
    
    if (error) {
      if (error.message.includes('already exists')) {
        console.log(`   ✅ Bucket '${name}' already exists`);
        return true;
      } else {
        console.error(`   ❌ Failed to create bucket '${name}':`, error.message);
        return false;
      }
    }
    
    console.log(`   ✅ Created bucket '${name}' successfully`);
    console.log(`   📝 ${description}`);
    console.log(`   🔒 Public: ${isPublic}`);
    console.log(`   📏 Size limit: ${(fileSizeLimit / 1024 / 1024).toFixed(1)}MB`);
    console.log(`   📎 Allowed types: ${allowedMimeTypes.join(', ')}`);
    
    return true;
  } catch (error) {
    console.error(`   ❌ Error creating bucket '${name}':`, error.message);
    return false;
  }
}

async function setupStoragePolicies() {
  console.log('🔒 Setting up storage RLS policies...');
  
  try {
    // Read the SQL migration file
    const fs = require('fs');
    const sqlContent = fs.readFileSync(
      path.join(__dirname, '../supabase/migrations/20240101000003_storage_rls_policies.sql'),
      'utf8'
    );
    
    // Split SQL commands and execute them
    const commands = sqlContent
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'));
    
    for (const command of commands) {
      if (command.trim()) {
        const { error } = await supabase.rpc('exec_sql', { sql: command });
        if (error && !error.message.includes('already exists')) {
          console.log(`   ⚠️  Policy command warning: ${error.message}`);
        }
      }
    }
    
    console.log('   ✅ Storage RLS policies configured');
    return true;
  } catch (error) {
    console.error('   ❌ Failed to set up storage policies:', error.message);
    console.log('   💡 You can manually apply the policies from:');
    console.log('      supabase/migrations/20240101000003_storage_rls_policies.sql');
    return false;
  }
}

async function setupStorageBuckets() {
  console.log('🗂️  Setting up Supabase storage buckets...');
  console.log('');
  
  let successCount = 0;
  
  for (const bucketConfig of REQUIRED_BUCKETS) {
    const success = await createBucket(bucketConfig);
    if (success) successCount++;
    console.log('');
  }
  
  console.log(`📊 Bucket setup complete: ${successCount}/${REQUIRED_BUCKETS.length} buckets ready`);
  console.log('');
  
  // Set up RLS policies
  const policiesSuccess = await setupStoragePolicies();
  console.log('');
  
  if (successCount === REQUIRED_BUCKETS.length && policiesSuccess) {
    console.log('✅ All storage buckets and policies are now configured!');
    console.log('');
    console.log('🎯 Next steps:');
    console.log('1. Test image uploads in your application');
    console.log('2. Verify bucket permissions in Supabase dashboard');
    console.log('3. Check that RLS policies are working correctly');
  } else {
    console.log('⚠️  Some setup steps failed. Please check the errors above.');
    console.log('');
    if (successCount < REQUIRED_BUCKETS.length) {
      console.log('💡 Create missing buckets manually in Supabase dashboard:');
      console.log('   Storage > Create new bucket');
    }
    if (!policiesSuccess) {
      console.log('💡 Apply RLS policies manually by running:');
      console.log('   supabase/migrations/20240101000003_storage_rls_policies.sql');
    }
  }
}

if (require.main === module) {
  setupStorageBuckets();
}

module.exports = { setupStorageBuckets };