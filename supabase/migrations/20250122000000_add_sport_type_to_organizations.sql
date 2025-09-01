-- Add sport_type column to organizations table
ALTER TABLE public.organizations 
ADD COLUMN sport_type TEXT DEFAULT 'Other' CHECK (sport_type IN ('Basketball', 'Football', 'Soccer', 'Baseball', 'Hockey', 'Volleyball', 'Tennis', 'Other'));

-- Update existing organizations to have a default sport type
UPDATE public.organizations 
SET sport_type = 'Other' 
WHERE sport_type IS NULL;

-- Make sport_type NOT NULL after setting defaults
ALTER TABLE public.organizations 
ALTER COLUMN sport_type SET NOT NULL;