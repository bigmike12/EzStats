-- EzStats Database Schema
-- Initial migration to set up all tables, RLS policies, and functions

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom types
CREATE TYPE subscription_tier AS ENUM ('free', 'pro', 'enterprise');
CREATE TYPE user_role AS ENUM ('player', 'coach', 'admin', 'super_admin');
CREATE TYPE game_status AS ENUM ('scheduled', 'in_progress', 'completed', 'cancelled');
CREATE TYPE stat_type AS ENUM ('points', 'assists', 'rebounds', 'steals', 'blocks', 'turnovers', 'fouls', 'minutes_played', 'field_goals_made', 'field_goals_attempted', 'three_pointers_made', 'three_pointers_attempted', 'free_throws_made', 'free_throws_attempted');

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    subscription_tier subscription_tier DEFAULT 'free',
    subscription_id TEXT,
    subscription_status TEXT,
    trial_ends_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organizations table
CREATE TABLE public.organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    logo_url TEXT,
    owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    subscription_tier subscription_tier DEFAULT 'free',
    max_teams INTEGER DEFAULT 1,
    max_players INTEGER DEFAULT 15,
    max_games INTEGER DEFAULT 10,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organization members table
CREATE TABLE public.organization_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    role user_role DEFAULT 'player',
    invited_by UUID REFERENCES public.users(id),
    invited_at TIMESTAMPTZ DEFAULT NOW(),
    joined_at TIMESTAMPTZ,
    UNIQUE(organization_id, user_id)
);

-- Teams table
CREATE TABLE public.teams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    logo_url TEXT,
    coach_id UUID REFERENCES public.users(id),
    season TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Players table
CREATE TABLE public.players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    jersey_number INTEGER,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    position TEXT,
    height_cm INTEGER,
    weight_kg INTEGER,
    date_of_birth DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(team_id, jersey_number)
);

-- Leagues table
CREATE TABLE public.leagues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    season TEXT,
    start_date DATE,
    end_date DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- League teams junction table
CREATE TABLE public.league_teams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    league_id UUID NOT NULL REFERENCES public.leagues(id) ON DELETE CASCADE,
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(league_id, team_id)
);

-- Games table
CREATE TABLE public.games (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    league_id UUID REFERENCES public.leagues(id) ON DELETE SET NULL,
    home_team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    away_team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    scheduled_at TIMESTAMPTZ NOT NULL,
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    status game_status DEFAULT 'scheduled',
    home_score INTEGER DEFAULT 0,
    away_score INTEGER DEFAULT 0,
    location TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (home_team_id != away_team_id)
);

-- Player stats table
CREATE TABLE public.player_stats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
    player_id UUID NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
    stat_type stat_type NOT NULL,
    value INTEGER NOT NULL DEFAULT 0,
    quarter INTEGER,
    timestamp_in_game INTEGER, -- seconds from game start
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(game_id, player_id, stat_type)
);

-- Team stats table (aggregated)
CREATE TABLE public.team_stats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    stat_type stat_type NOT NULL,
    value INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(game_id, team_id, stat_type)
);

-- Usage tracking table
CREATE TABLE public.usage_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    feature TEXT NOT NULL,
    usage_count INTEGER DEFAULT 1,
    date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(organization_id, feature, date)
);

-- Subscription limits table
CREATE TABLE public.subscription_limits (
    tier subscription_tier PRIMARY KEY,
    max_teams INTEGER NOT NULL,
    max_players_per_team INTEGER NOT NULL,
    max_games_per_month INTEGER NOT NULL,
    max_exports_per_month INTEGER NOT NULL,
    advanced_analytics BOOLEAN DEFAULT false,
    real_time_stats BOOLEAN DEFAULT false,
    custom_reports BOOLEAN DEFAULT false,
    api_access BOOLEAN DEFAULT false
);

-- Insert default subscription limits
INSERT INTO public.subscription_limits (tier, max_teams, max_players_per_team, max_games_per_month, max_exports_per_month, advanced_analytics, real_time_stats, custom_reports, api_access) VALUES
('free', 1, 15, 10, 2, false, false, false, false),
('pro', 5, 25, 50, 10, true, true, false, false),
('enterprise', -1, -1, -1, -1, true, true, true, true); -- -1 means unlimited

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leagues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.league_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_tracking ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users policies
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- Organizations policies
CREATE POLICY "Organization owners can manage their organizations" ON public.organizations
    FOR ALL USING (auth.uid() = owner_id);

CREATE POLICY "Organization members can view their organizations" ON public.organizations
    FOR SELECT USING (
        id IN (
            SELECT organization_id FROM public.organization_members 
            WHERE user_id = auth.uid()
        )
    );

-- Organization members policies
CREATE POLICY "Organization owners can manage members" ON public.organization_members
    FOR ALL USING (
        organization_id IN (
            SELECT id FROM public.organizations WHERE owner_id = auth.uid()
        )
    );

CREATE POLICY "Members can view organization membership" ON public.organization_members
    FOR SELECT USING (
        user_id = auth.uid() OR 
        organization_id IN (
            SELECT id FROM public.organizations WHERE owner_id = auth.uid()
        )
    );

-- Teams policies
CREATE POLICY "Organization members can view teams" ON public.teams
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM public.organization_members 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Coaches and admins can manage teams" ON public.teams
    FOR ALL USING (
        organization_id IN (
            SELECT om.organization_id FROM public.organization_members om
            JOIN public.organizations o ON o.id = om.organization_id
            WHERE om.user_id = auth.uid() 
            AND (om.role IN ('coach', 'admin') OR o.owner_id = auth.uid())
        )
    );

-- Players policies
CREATE POLICY "Team members can view players" ON public.players
    FOR SELECT USING (
        team_id IN (
            SELECT t.id FROM public.teams t
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            WHERE om.user_id = auth.uid()
        )
    );

CREATE POLICY "Coaches and admins can manage players" ON public.players
    FOR ALL USING (
        team_id IN (
            SELECT t.id FROM public.teams t
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            JOIN public.organizations o ON o.id = t.organization_id
            WHERE om.user_id = auth.uid() 
            AND (om.role IN ('coach', 'admin') OR o.owner_id = auth.uid())
        )
    );

-- Games policies
CREATE POLICY "Organization members can view games" ON public.games
    FOR SELECT USING (
        home_team_id IN (
            SELECT t.id FROM public.teams t
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            WHERE om.user_id = auth.uid()
        ) OR
        away_team_id IN (
            SELECT t.id FROM public.teams t
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            WHERE om.user_id = auth.uid()
        )
    );

CREATE POLICY "Coaches and admins can manage games" ON public.games
    FOR ALL USING (
        home_team_id IN (
            SELECT t.id FROM public.teams t
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            JOIN public.organizations o ON o.id = t.organization_id
            WHERE om.user_id = auth.uid() 
            AND (om.role IN ('coach', 'admin') OR o.owner_id = auth.uid())
        ) OR
        away_team_id IN (
            SELECT t.id FROM public.teams t
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            JOIN public.organizations o ON o.id = t.organization_id
            WHERE om.user_id = auth.uid() 
            AND (om.role IN ('coach', 'admin') OR o.owner_id = auth.uid())
        )
    );

-- Player stats policies
CREATE POLICY "Organization members can view player stats" ON public.player_stats
    FOR SELECT USING (
        game_id IN (
            SELECT g.id FROM public.games g
            JOIN public.teams t ON t.id = g.home_team_id OR t.id = g.away_team_id
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            WHERE om.user_id = auth.uid()
        )
    );

CREATE POLICY "Coaches and admins can manage player stats" ON public.player_stats
    FOR ALL USING (
        game_id IN (
            SELECT g.id FROM public.games g
            JOIN public.teams t ON t.id = g.home_team_id OR t.id = g.away_team_id
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            JOIN public.organizations o ON o.id = t.organization_id
            WHERE om.user_id = auth.uid() 
            AND (om.role IN ('coach', 'admin') OR o.owner_id = auth.uid())
        )
    );

-- Team stats policies (similar to player stats)
CREATE POLICY "Organization members can view team stats" ON public.team_stats
    FOR SELECT USING (
        game_id IN (
            SELECT g.id FROM public.games g
            JOIN public.teams t ON t.id = g.home_team_id OR t.id = g.away_team_id
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            WHERE om.user_id = auth.uid()
        )
    );

CREATE POLICY "Coaches and admins can manage team stats" ON public.team_stats
    FOR ALL USING (
        game_id IN (
            SELECT g.id FROM public.games g
            JOIN public.teams t ON t.id = g.home_team_id OR t.id = g.away_team_id
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            JOIN public.organizations o ON o.id = t.organization_id
            WHERE om.user_id = auth.uid() 
            AND (om.role IN ('coach', 'admin') OR o.owner_id = auth.uid())
        )
    );

-- Usage tracking policies
CREATE POLICY "Organization owners can view usage" ON public.usage_tracking
    FOR SELECT USING (
        organization_id IN (
            SELECT id FROM public.organizations WHERE owner_id = auth.uid()
        )
    );

-- Functions

-- Function to handle user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'avatar_url'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user registration
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON public.organizations
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON public.teams
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_players_updated_at BEFORE UPDATE ON public.players
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_leagues_updated_at BEFORE UPDATE ON public.leagues
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_games_updated_at BEFORE UPDATE ON public.games
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_team_stats_updated_at BEFORE UPDATE ON public.team_stats
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to track feature usage
CREATE OR REPLACE FUNCTION public.track_usage(
    org_id UUID,
    feature_name TEXT
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO public.usage_tracking (organization_id, feature, usage_count, date)
    VALUES (org_id, feature_name, 1, CURRENT_DATE)
    ON CONFLICT (organization_id, feature, date)
    DO UPDATE SET usage_count = usage_tracking.usage_count + 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check subscription limits
CREATE OR REPLACE FUNCTION public.check_subscription_limit(
    org_id UUID,
    feature_type TEXT,
    current_count INTEGER DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
    org_tier subscription_tier;
    limit_value INTEGER;
BEGIN
    -- Get organization's subscription tier
    SELECT subscription_tier INTO org_tier
    FROM public.organizations
    WHERE id = org_id;
    
    -- Get the limit for this feature
    CASE feature_type
        WHEN 'teams' THEN
            SELECT max_teams INTO limit_value FROM public.subscription_limits WHERE tier = org_tier;
        WHEN 'players' THEN
            SELECT max_players_per_team INTO limit_value FROM public.subscription_limits WHERE tier = org_tier;
        WHEN 'games' THEN
            SELECT max_games_per_month INTO limit_value FROM public.subscription_limits WHERE tier = org_tier;
        WHEN 'exports' THEN
            SELECT max_exports_per_month INTO limit_value FROM public.subscription_limits WHERE tier = org_tier;
        ELSE
            RETURN false;
    END CASE;
    
    -- -1 means unlimited
    IF limit_value = -1 THEN
        RETURN true;
    END IF;
    
    -- Check if current count is within limit
    RETURN COALESCE(current_count, 0) < limit_value;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Indexes for performance
CREATE INDEX idx_organization_members_user_id ON public.organization_members(user_id);
CREATE INDEX idx_organization_members_org_id ON public.organization_members(organization_id);
CREATE INDEX idx_teams_organization_id ON public.teams(organization_id);
CREATE INDEX idx_players_team_id ON public.players(team_id);
CREATE INDEX idx_players_user_id ON public.players(user_id);
CREATE INDEX idx_games_home_team ON public.games(home_team_id);
CREATE INDEX idx_games_away_team ON public.games(away_team_id);
CREATE INDEX idx_games_scheduled_at ON public.games(scheduled_at);
CREATE INDEX idx_player_stats_game_id ON public.player_stats(game_id);
CREATE INDEX idx_player_stats_player_id ON public.player_stats(player_id);
CREATE INDEX idx_team_stats_game_id ON public.team_stats(game_id);
CREATE INDEX idx_team_stats_team_id ON public.team_stats(team_id);
CREATE INDEX idx_usage_tracking_org_date ON public.usage_tracking(organization_id, date);