-- Add photo_url column to players table
-- This migration adds the missing photo_url column that the application expects

ALTER TABLE public.players 
ADD COLUMN photo_url TEXT;

-- Add comment for documentation
COMMENT ON COLUMN public.players.photo_url IS 'URL to player profile photo/headshot';