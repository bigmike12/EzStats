-- Add logo_url column to leagues table
ALTER TABLE public.leagues 
ADD COLUMN logo_url TEXT;

-- Add comment for documentation
COMMENT ON COLUMN public.leagues.logo_url IS 'URL to the league logo image stored in Supabase storage';