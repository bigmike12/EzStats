-- Add sport_type column to leagues table
ALTER TABLE public.leagues 
ADD COLUMN sport_type TEXT DEFAULT 'Other' CHECK (sport_type IN ('Basketball', 'Football', 'Flag Football', 'Soccer', 'Baseball', 'Hockey', 'Volleyball', 'Tennis', 'Other'));

-- Update existing leagues to have a default sport type
UPDATE public.leagues 
SET sport_type = 'Other' 
WHERE sport_type IS NULL;

-- Make sport_type NOT NULL after setting defaults
ALTER TABLE public.leagues 
ALTER COLUMN sport_type SET NOT NULL;