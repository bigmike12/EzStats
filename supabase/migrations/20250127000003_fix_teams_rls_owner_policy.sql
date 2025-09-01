-- Fix the coaches_manage_teams policy to properly handle organization owners
-- The current policy requires organization_members record, but owners might not have one

DROP POLICY IF EXISTS "coaches_manage_teams" ON public.teams;

-- Create a new policy that handles both organization members and owners
CREATE POLICY "coaches_manage_teams" ON public.teams
    FOR ALL USING (
        -- User is a member with coach/admin role
        EXISTS (
            SELECT 1 FROM public.organization_members om
            WHERE om.organization_id = teams.organization_id
            AND om.user_id = auth.uid() 
            AND om.role IN ('coach', 'admin')
        )
        OR
        -- User is the organization owner
        EXISTS (
            SELECT 1 FROM public.organizations o
            WHERE o.id = teams.organization_id
            AND o.owner_id = auth.uid()
        )
    );