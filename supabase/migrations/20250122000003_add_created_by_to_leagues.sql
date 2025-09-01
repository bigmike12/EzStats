-- Add created_by column to leagues table
ALTER TABLE public.leagues 
ADD COLUMN created_by UUID REFERENCES public.users(id);

-- Update existing leagues to set created_by to the organization owner
-- This assumes the organization owner should be the league creator for existing leagues
UPDATE public.leagues 
SET created_by = (
    SELECT owner_id 
    FROM public.organizations 
    WHERE organizations.id = leagues.organization_id
)
WHERE created_by IS NULL;

-- Make created_by NOT NULL after setting defaults
ALTER TABLE public.leagues 
ALTER COLUMN created_by SET NOT NULL;