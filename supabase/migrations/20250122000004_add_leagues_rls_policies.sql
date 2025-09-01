-- Add RLS policies for leagues table

-- Allow users to view leagues in organizations they belong to
CREATE POLICY "Organization members can view leagues" ON public.leagues
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM public.organization_members 
            WHERE user_id = auth.uid()
        ) OR
        organization_id IN (
            SELECT id FROM public.organizations
            WHERE owner_id = auth.uid()
        )
    );

-- Allow organization owners to create leagues
CREATE POLICY "Organization owners can create leagues" ON public.leagues
    FOR INSERT WITH CHECK (
        auth.uid() = created_by AND
        organization_id IN (
            SELECT id FROM public.organizations
            WHERE owner_id = auth.uid()
        )
    );

-- Allow organization owners to update their leagues
CREATE POLICY "Organization owners can update leagues" ON public.leagues
    FOR UPDATE USING (
        organization_id IN (
            SELECT id FROM public.organizations
            WHERE owner_id = auth.uid()
        )
    );

-- Allow organization owners to delete their leagues
CREATE POLICY "Organization owners can delete leagues" ON public.leagues
    FOR DELETE USING (
        organization_id IN (
            SELECT id FROM public.organizations
            WHERE owner_id = auth.uid()
        )
    );