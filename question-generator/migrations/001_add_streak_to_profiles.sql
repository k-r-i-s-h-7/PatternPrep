-- Migration to add streak tracking fields to profiles table
-- Run this in your Supabase SQL editor

-- Add streak columns to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS current_streak INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS longest_streak INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_activity_date DATE;

-- Add comments to document the columns
COMMENT ON COLUMN profiles.current_streak IS 'Current consecutive days with at least one question solved';
COMMENT ON COLUMN profiles.longest_streak IS 'Longest streak ever achieved by the user';
COMMENT ON COLUMN profiles.last_activity_date IS 'Date of the last question attempt (YYYY-MM-DD format)';

-- Create an index on last_activity_date for faster queries
CREATE INDEX IF NOT EXISTS idx_profiles_last_activity_date ON profiles(last_activity_date);

-- Optional: Function to automatically update streak when question_attempts are inserted
-- This can be used as a trigger or called manually
CREATE OR REPLACE FUNCTION update_user_streak()
RETURNS TRIGGER AS $$
DECLARE
    streak_days INTEGER;
    last_date DATE;
    today DATE;
BEGIN
    -- Get today's date
    today := CURRENT_DATE;
    
    -- Get the last activity date from profiles
    SELECT last_activity_date INTO last_date
    FROM profiles
    WHERE id = NEW.user_id;
    
    -- If this is the first activity or it's a new day
    IF last_date IS NULL OR last_date < today THEN
        -- Update last_activity_date
        UPDATE profiles
        SET last_activity_date = today
        WHERE id = NEW.user_id;
        
        -- Note: The actual streak calculation is done client-side
        -- for more accurate consecutive day tracking
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update last_activity_date on new attempts
DROP TRIGGER IF EXISTS trigger_update_streak ON question_attempts;
CREATE TRIGGER trigger_update_streak
    AFTER INSERT ON question_attempts
    FOR EACH ROW
    EXECUTE FUNCTION update_user_streak();
