-- Add Flag Football to sport_type check constraint

-- Drop the existing check constraint
ALTER TABLE public.organizations 
DROP CONSTRAINT IF EXISTS organizations_sport_type_check;

-- Add the updated check constraint with Flag Football
ALTER TABLE public.organizations 
ADD CONSTRAINT organizations_sport_type_check 
CHECK (sport_type IN ('Basketball', 'Football', 'Flag Football', 'Soccer', 'Baseball', 'Hockey', 'Volleyball', 'Tennis', 'Other'));