-- Add username field to users table (must be UNIQUE and NOT NULL)
ALTER TABLE users ADD COLUMN IF NOT EXISTS username text UNIQUE;

-- Update existing users with generated usernames (run this manually if needed)
-- UPDATE users SET username = LOWER(REPLACE(full_name, ' ', '')) || FLOOR(RANDOM() * 9000 + 1000)::text WHERE username IS NULL;

-- Add new profile fields to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_public boolean DEFAULT true;
ALTER TABLE users ADD COLUMN IF NOT EXISTS bio text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS location text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS hacker_title text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS signature_skill text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS dedication_score int DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS best_streak int DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS current_streak int DEFAULT 0;

-- Create badges table
CREATE TABLE IF NOT EXISTS badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  badge_name text NOT NULL,
  earned_at timestamptz DEFAULT now()
);

-- Create skill_scores table
CREATE TABLE IF NOT EXISTS skill_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  networking int DEFAULT 0,
  web_hacking int DEFAULT 0,
  exploitation int DEFAULT 0,
  forensics int DEFAULT 0,
  cloud_security int DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- Add RLS policies
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_scores ENABLE ROW LEVEL SECURITY;

-- Badges: anyone can read, user can insert their own
CREATE POLICY "Anyone can read badges" ON badges FOR SELECT USING (true);
CREATE POLICY "Users can insert own badges" ON badges FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Skill scores: anyone can read, user can update their own
CREATE POLICY "Anyone can read skill_scores" ON skill_scores FOR SELECT USING (true);
CREATE POLICY "Users can update own skill_scores" ON skill_scores FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own skill_scores" ON skill_scores FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Make username required for new users (this is handled in the webhook)
