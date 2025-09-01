-- Fix organization_members RLS policy to allow members to view other members in the same organization

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "direct_org_owners_manage_members" ON public.organization_members;
DROP POLICY IF EXISTS "members_view_own_membership" ON public.organization_members;

-- Create a policy that allows organization owners to manage all members
CREATE POLICY "org_owners_manage_members" ON public.organization_members
    FOR ALL USING (
        organization_id IN (
            SELECT id FROM public.organizations WHERE owner_id = auth.uid()
        )
    );

-- Create a policy that allows members to view other members in the same organization
CREATE POLICY "members_view_organization_members" ON public.organization_members
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id 
            FROM public.organization_members 
            WHERE user_id = auth.uid()
        )
    );

-- Create a policy that allows users to view their own membership
CREATE POLICY "users_view_own_membership" ON public.organization_members
    FOR SELECT USING (user_id = auth.uid());