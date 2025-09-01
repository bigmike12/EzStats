-- Fix circular dependency between organizations and organization_members RLS policies

-- Drop the problematic policies that create circular references
DROP POLICY IF EXISTS "Organization members can view their organizations" ON public.organizations;
DROP POLICY IF EXISTS "Members can view organization membership" ON public.organization_members;
DROP POLICY IF EXISTS "Team members can view players" ON public.players;
DROP POLICY IF EXISTS "Organization members can view games" ON public.games;
DROP POLICY IF EXISTS "Organization members can view teams" ON public.teams;

-- Recreate organizations policy without circular reference
-- Only allow organization owners to view their organizations directly
CREATE POLICY "Organization owners can view their organizations" ON public.organizations
    FOR SELECT USING (auth.uid() = owner_id);

-- Recreate organization_members policy without circular reference
CREATE POLICY "Members can view organization membership" ON public.organization_members
    FOR SELECT USING (
        user_id = auth.uid() OR 
        organization_id IN (
            SELECT id FROM public.organizations WHERE owner_id = auth.uid()
        )
    );

-- Add a separate policy for organization members to view organizations
-- This breaks the circular dependency by using a direct membership check
CREATE POLICY "Organization members can view organizations via membership" ON public.organizations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.organization_members om 
            WHERE om.organization_id = organizations.id 
            AND om.user_id = auth.uid()
        )
    );

-- Recreate teams policy with direct membership check
CREATE POLICY "Organization members can view teams" ON public.teams
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.organization_members om 
            WHERE om.organization_id = teams.organization_id 
            AND om.user_id = auth.uid()
        )
    );

-- Recreate players policy with direct membership check
CREATE POLICY "Team members can view players" ON public.players
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.teams t
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            WHERE t.id = players.team_id 
            AND om.user_id = auth.uid()
        )
    );

-- Recreate games policy with direct membership check
CREATE POLICY "Organization members can view games" ON public.games
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.teams t
            JOIN public.organization_members om ON om.organization_id = t.organization_id
            WHERE (t.id = games.home_team_id OR t.id = games.away_team_id)
            AND om.user_id = auth.uid()
        )
    );