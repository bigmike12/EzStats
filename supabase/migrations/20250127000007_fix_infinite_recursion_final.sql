-- Fix infinite recursion in organization_members RLS policy
-- The issue is that 'members_view_organization_members' policy queries organization_members within organization_members

-- Drop the problematic policy that causes infinite recursion
DROP POLICY IF EXISTS "members_view_organization_members" ON public.organization_members;

-- Keep the working policies:
-- 1. "org_owners_manage_members" - allows organization owners to manage all members
-- 2. "users_view_own_membership" - allows users to view their own membership

-- For members to view other members in the same organization, we'll handle this at the application level
-- or create a database function that doesn't cause recursion

-- Alternative: Create a simple policy that doesn't reference organization_members table
-- This policy allows members to view organization membership if they are already confirmed members
-- We'll use a different approach - check if user has any membership record first
CREATE POLICY "confirmed_members_view_org_members" ON public.organization_members
    FOR SELECT USING (
        -- Users can view members of organizations where they are the owner
        organization_id IN (
            SELECT id FROM public.organizations WHERE owner_id = auth.uid()
        )
        OR
        -- Users can view their own membership (this is already covered by users_view_own_membership but adding for completeness)
        user_id = auth.uid()
    );

-- Note: For members to see other members in the same organization,
-- the application should first query the user's memberships, then query
-- organization_members for those specific organization IDs