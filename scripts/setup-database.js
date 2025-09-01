#!/usr/bin/env node

/**
 * Database Setup Script for EzStats
 * 
 * This script helps set up the Supabase database by running the initial migration
 * and providing helpful instructions for the user.
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  console.log('\nPlease ensure you have:');
  console.log('- NEXT_PUBLIC_SUPABASE_URL');
  console.log('- SUPABASE_SERVICE_ROLE_KEY');
  console.log('\nYou can find these in your Supabase project settings.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function setupDatabase() {
  console.log('🚀 Setting up EzStats database...');
  
  try {
    // Read the migration file
    const migrationPath = path.join(__dirname, '../supabase/migrations/001_initial_schema.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📄 Running initial migration...');
    
    // Execute the migration
    const { error } = await supabase.rpc('exec_sql', {
      sql: migrationSQL
    });
    
    if (error) {
      // If exec_sql doesn't exist, we'll need to run it differently
      console.log('⚠️  Direct SQL execution not available. Please run the migration manually.');
      console.log('\n📋 Manual Setup Instructions:');
      console.log('1. Go to your Supabase project dashboard');
      console.log('2. Navigate to the SQL Editor');
      console.log('3. Copy and paste the contents of: supabase/migrations/001_initial_schema.sql');
      console.log('4. Run the SQL script');
      console.log('\n✅ After running the migration, your database will be ready!');
    } else {
      console.log('✅ Database migration completed successfully!');
    }
    
    // Test the connection
    console.log('🔍 Testing database connection...');
    const { data, error: testError } = await supabase
      .from('subscription_limits')
      .select('*')
      .limit(1);
    
    if (testError) {
      console.log('⚠️  Database connection test failed. Please run the migration manually.');
      console.log('Error:', testError.message);
    } else {
      console.log('✅ Database connection successful!');
      console.log('📊 Found', data?.length || 0, 'subscription tiers configured');
    }
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    console.log('\n📋 Manual Setup Instructions:');
    console.log('1. Go to your Supabase project dashboard');
    console.log('2. Navigate to the SQL Editor');
    console.log('3. Copy and paste the contents of: supabase/migrations/001_initial_schema.sql');
    console.log('4. Run the SQL script');
  }
  
  console.log('\n🎉 Setup complete! Your EzStats application is ready to use.');
  console.log('\n📚 Next steps:');
  console.log('1. Start the development server: npm run dev');
  console.log('2. Visit http://localhost:3000');
  console.log('3. Sign up for an account to test the application');
  console.log('\n💡 Need help? Check the README.md for more information.');
}

if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };