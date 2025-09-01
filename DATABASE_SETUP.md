# EzStats Database Setup Guide

This guide will help you set up the Supabase database for your EzStats application.

## Prerequisites

1. **Supabase Account**: Create a free account at [supabase.com](https://supabase.com)
2. **Supabase Project**: Create a new project in your Supabase dashboard
3. **Environment Variables**: You should have received your Supabase URL and anonymous key

## Quick Setup

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Configure Environment Variables

Your `.env.local` file has been updated with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://odcovagsbmzodeojhuyp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Important**: You still need to add your **Service Role Key** for database setup:

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project: `odcovagsbmzodeojhuyp`
3. Go to **Settings** → **API**
4. Copy the **service_role** key (not the anon key)
5. Update your `.env.local` file:

```env
SUPABASE_SERVICE_ROLE_KEY=your_actual_service_role_key_here
```

### Step 3: Set Up the Database

Run the automated setup script:

```bash
npm run setup-db
```

If the automated setup doesn't work, follow the manual setup below.

## Manual Database Setup

If the automated script fails, you can set up the database manually:

### Step 1: Access Supabase SQL Editor

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **SQL Editor** in the left sidebar

### Step 2: Run the Migration

1. Open the file `supabase/migrations/001_initial_schema.sql`
2. Copy the entire contents
3. Paste it into the SQL Editor
4. Click **Run** to execute the migration

### Step 3: Verify Setup

After running the migration, you should see these tables in your **Table Editor**:

- `users` - User profiles and subscription info
- `organizations` - Team organizations
- `organization_members` - Organization membership
- `teams` - Basketball teams
- `players` - Team players
- `leagues` - League management
- `games` - Game records
- `player_stats` - Individual player statistics
- `team_stats` - Team statistics
- `usage_tracking` - Feature usage tracking
- `subscription_limits` - Tier-based limits

## Database Schema Overview

The EzStats database is designed with the following key features:

### 🔐 Security Features
- **Row Level Security (RLS)** enabled on all tables
- **Role-based access control** (player, coach, admin, super_admin)
- **Tier-based permissions** (free, pro, enterprise)

### 📊 Core Entities
- **Organizations**: Top-level containers for teams
- **Teams**: Basketball teams within organizations
- **Players**: Individual team members
- **Games**: Match records with scores and timing
- **Statistics**: Detailed player and team performance data

### 💰 Subscription Management
- **Tiered Access**: Free, Pro, and Enterprise tiers
- **Usage Tracking**: Monitor feature usage per organization
- **Limit Enforcement**: Automatic enforcement of tier limits

### 🚀 Performance Features
- **Optimized Indexes**: Fast queries for common operations
- **Automatic Timestamps**: Created/updated tracking
- **Data Integrity**: Foreign key constraints and checks

## Subscription Tiers

The database comes pre-configured with three subscription tiers:

| Feature | Free | Pro | Enterprise |
|---------|------|-----|------------|
| Teams | 1 | 5 | Unlimited |
| Players per Team | 15 | 25 | Unlimited |
| Games per Month | 10 | 50 | Unlimited |
| Exports per Month | 2 | 10 | Unlimited |
| Advanced Analytics | ❌ | ✅ | ✅ |
| Real-time Stats | ❌ | ✅ | ✅ |
| Custom Reports | ❌ | ❌ | ✅ |
| API Access | ❌ | ❌ | ✅ |

## Testing the Setup

### Step 1: Start the Application

```bash
npm run dev
```

### Step 2: Test Authentication

1. Visit `http://localhost:3000`
2. Click "Get Started" to go to the auth page
3. Sign up with a new account
4. Verify that you're redirected to the dashboard

### Step 3: Verify Database Integration

1. Check that your user profile appears in the dashboard
2. The subscription tier should show as "Free"
3. Usage limits should be displayed correctly

## Troubleshooting

### Common Issues

**1. "Invalid URL" Error**
- Verify your `NEXT_PUBLIC_SUPABASE_URL` is correct
- Ensure there are no extra spaces or characters

**2. "Invalid API Key" Error**
- Check your `NEXT_PUBLIC_SUPABASE_ANON_KEY` is correct
- Make sure you're using the anon key, not the service role key for the public variable

**3. "Permission Denied" Error**
- Ensure RLS policies are set up correctly
- Check that the migration ran successfully

**4. Setup Script Fails**
- Verify your `SUPABASE_SERVICE_ROLE_KEY` is set correctly
- Try the manual setup method instead

### Getting Help

If you encounter issues:

1. Check the browser console for error messages
2. Check the terminal output for detailed error information
3. Verify all environment variables are set correctly
4. Ensure your Supabase project is active and accessible

## Next Steps

Once your database is set up:

1. **Explore the Application**: Test creating teams, adding players, and recording games
2. **Customize Settings**: Adjust subscription limits or add custom stat types
3. **Set Up Stripe**: Configure payment processing for subscription upgrades
4. **Deploy**: Deploy your application to production

## Security Notes

- **Never commit** your service role key to version control
- **Use environment variables** for all sensitive configuration
- **Regularly rotate** your API keys for security
- **Monitor usage** through the Supabase dashboard

---

🎉 **Congratulations!** Your EzStats database is now ready for basketball statistics tracking!