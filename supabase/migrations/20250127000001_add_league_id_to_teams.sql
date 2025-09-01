-- Add league_id column to teams table
ALTER TABLE public.teams 
ADD COLUMN league_id UUID REFERENCES public.leagues(id) ON DELETE SET NULL;

-- Create index for better performance
CREATE INDEX idx_teams_league_id ON public.teams(league_id);

-- Update RLS policy for teams to work with organization-based access
-- Drop the existing policy that expects league_id
DROP POLICY IF EXISTS "League admins can create teams" ON public.teams;
DROP POLICY IF EXISTS "Coaches and admins can manage teams" ON public.teams;

-- Create new policy that works with organization membership
CREATE POLICY "Organization coaches and admins can create teams" ON public.teams
    FOR INSERT WITH CHECK (
        organization_id IN (
            SELECT om.organization_id 
            FROM public.organization_members om
            JOIN public.organizations o ON o.id = om.organization_id
            WHERE om.user_id = auth.uid() 
            AND (om.role IN ('coach', 'admin') OR o.owner_id = auth.uid())
        )
    );

CREATE POLICY "Organization coaches and admins can manage teams" ON public.teams
    FOR ALL USING (
        organization_id IN (
            SELECT om.organization_id 
            FROM public.organization_members om
            JOIN public.organizations o ON o.id = om.organization_id
            WHERE om.user_id = auth.uid() 
            AND (om.role IN ('coach', 'admin') OR o.owner_id = auth.uid())
        )
    );

CREATE POLICY "Organization members can view teams" ON public.teams
    FOR SELECT USING (
        organization_id IN (
            SELECT om.organization_id 
            FROM public.organization_members om
            WHERE om.user_id = auth.uid()
        )
    );