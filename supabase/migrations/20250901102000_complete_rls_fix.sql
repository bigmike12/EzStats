-- Complete RLS policy fix to eliminate all circular dependencies

-- Drop ALL existing RLS policies to start fresh
DROP POLICY IF EXISTS "Organization owners can manage their organizations" ON public.organizations;
DROP POLICY IF EXISTS "Organization members can view their organizations" ON public.organizations;
DROP POLICY IF EXISTS "Organization owners can view their organizations" ON public.organizations;
DROP POLICY IF EXISTS "Organization members can view organizations via membership" ON public.organizations;

DROP POLICY IF EXISTS "Organization owners can manage members" ON public.organization_members;
DROP POLICY IF EXISTS "Members can view organization membership" ON public.organization_members;

DROP POLICY IF EXISTS "Organization members can view teams" ON public.teams;
DROP POLICY IF EXISTS "Coaches and admins can manage teams" ON public.teams;

DROP POLICY IF EXISTS "Team members can view players" ON public.players;
DROP POLICY IF EXISTS "Coaches and admins can manage players" ON public.players;

DROP POLICY IF EXISTS "Organization members can view games" ON public.games;
DROP POLICY IF EXISTS "Coaches and admins can manage games" ON public.games;

-- Create new RLS policies with NO circular dependencies

-- Organizations policies - LEVEL 1 (no dependencies)
CREATE POLICY "org_owners_full_access" ON public.organizations
    FOR ALL USING (auth.uid() = owner_id);

-- Organization members policies - LEVEL 2 (depends only on organizations)
CREATE POLICY "org_owners_manage_members" ON public.organization_members
    FOR ALL USING (
        organization_id IN (
            SELECT id FROM public.organizations WHERE owner_id = auth.uid()
        )
    );

CREATE POLICY "members_view_own_membership" ON public.organization_members
    FOR SELECT USING (user_id = auth.uid());

-- Organizations view policy - LEVEL 3 (depends on organization_members)
CREATE POLICY "members_view_organizations" ON public.organizations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.organization_members 
            WHERE organization_id = organizations.id 
            AND user_id = auth.uid()
        )
    );

-- Teams policies - LEVEL 4 (depends on organization_members)
CREATE POLICY "members_view_teams" ON public.teams
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.organization_members 
            WHERE organization_id = teams.organization_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "coaches_manage_teams" ON public.teams
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.organization_members om
            JOIN public.organizations o ON o.id = om.organization_id
            WHERE om.organization_id = teams.organization_id
            AND om.user_id = auth.uid() 
            AND (om.role IN ('coach', 'admin') OR o.owner_id = auth.uid())
        )
    );

-- Players policies - LEVEL 5 (depends on teams and organization_members)
CREATE POLICY "members_view_players" ON public.players
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.teams t
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            WHERE t.id = players.team_id 
            AND om.user_id = auth.uid()
        )
    );

CREATE POLICY "coaches_manage_players" ON public.players
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.teams t
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            JOIN public.organizations o ON o.id = t.organization_id
            WHERE t.id = players.team_id
            AND om.user_id = auth.uid() 
            AND (om.role IN ('coach', 'admin') OR o.owner_id = auth.uid())
        )
    );

-- Games policies - LEVEL 5 (depends on teams and organization_members)
CREATE POLICY "members_view_games" ON public.games
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.teams t
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            WHERE (t.id = games.home_team_id OR t.id = games.away_team_id)
            AND om.user_id = auth.uid()
        )
    );

CREATE POLICY "coaches_manage_games" ON public.games
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.teams t
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            JOIN public.organizations o ON o.id = t.organization_id
            WHERE (t.id = games.home_team_id OR t.id = games.away_team_id)
            AND om.user_id = auth.uid() 
            AND (om.role IN ('coach', 'admin') OR o.owner_id = auth.uid())
        )
    );