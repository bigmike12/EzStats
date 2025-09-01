-- Fix players RLS policy to properly handle organization owners
-- The current policy requires organization membership, but owners might not have membership records

-- Drop the existing policy
DROP POLICY IF EXISTS "coaches_manage_players" ON public.players;

-- Create updated policy that allows both organization members with proper roles AND organization owners
CREATE POLICY "coaches_manage_players" ON public.players
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.teams t
            JOIN public.organizations o ON o.id = t.organization_id
            LEFT JOIN public.organization_members om ON om.organization_id = t.organization_id AND om.user_id = auth.uid()
            WHERE t.id = players.team_id
            AND (
                -- Organization owner can manage all players
                o.owner_id = auth.uid()
                OR
                -- Organization members with coach/admin roles can manage players
                (om.user_id IS NOT NULL AND om.role IN ('coach', 'admin'))
            )
        )
    );