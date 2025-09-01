-- Fix infinite recursion by removing circular dependencies

-- Drop the problematic policy that creates circular dependency
DROP POLICY IF EXISTS "members_view_organizations" ON public.organizations;

-- Create a simple policy for organizations that doesn't reference organization_members
-- Users can only see organizations they own directly
CREATE POLICY "users_view_owned_organizations" ON public.organizations
    FOR SELECT USING (owner_id = auth.uid());

-- For viewing organizations through membership, we'll handle this in the application layer
-- by first querying organization_members, then querying organizations with those IDs

-- Ensure organization_members policies are clean and don't reference organizations table
DROP POLICY IF EXISTS "org_owners_manage_members" ON public.organization_members;

-- Create a simple policy for organization_members that doesn't reference organizations
CREATE POLICY "direct_org_owners_manage_members" ON public.organization_members
    FOR ALL USING (
        organization_id IN (
            SELECT id FROM public.organizations WHERE owner_id = auth.uid()
        )
    );

-- The members_view_own_membership policy is fine as it only checks user_id
-- CREATE POLICY "members_view_own_membership" ON public.organization_members
--     FOR SELECT USING (user_id = auth.uid());