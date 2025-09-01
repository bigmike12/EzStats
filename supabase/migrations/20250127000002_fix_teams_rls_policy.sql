-- Fix the coaches_manage_teams policy that has a bug in the JOIN
-- Drop the existing policies that conflict
DROP POLICY IF EXISTS "coaches_manage_teams" ON public.teams;
DROP POLICY IF EXISTS "Organization coaches and admins can create teams" ON public.teams;
DROP POLICY IF EXISTS "Organization coaches and admins can manage teams" ON public.teams;
DROP POLICY IF EXISTS "Organization members can view teams" ON public.teams;

-- Create the corrected policy for team management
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