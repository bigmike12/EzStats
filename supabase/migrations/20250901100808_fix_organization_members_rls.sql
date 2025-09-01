-- Fix infinite recursion in organization_members RLS policy

-- Drop the problematic policy
DROP POLICY IF EXISTS "Members can view organization membership" ON public.organization_members;

-- Recreate the policy without circular reference
CREATE POLICY "Members can view organization membership" ON public.organization_members
    FOR SELECT USING (
        user_id = auth.uid() OR 
        organization_id IN (
            SELECT id FROM public.organizations WHERE owner_id = auth.uid()
        )
    );