-- ==============================================================================
-- SUDOKU KING: COMPREHENSIVE SECURITY HARDENING & DATABASE REMEDIATION SCRIPT
-- ==============================================================================
-- Instructions:
-- 1. Open your Supabase Dashboard: https://supabase.com/dashboard/project/jerfutffhhvgzrwrxdmf/sql/new
-- 2. Paste this entire SQL script and click "Run".
-- ==============================================================================

BEGIN;

-- ==============================================================================
-- PART 1: PURGE ALL ATTACKER, PROBE, AND SPAM DATA
-- ==============================================================================

-- 1. Delete malicious scores (impossible scores or impossible completion times)
DELETE FROM public.scores 
WHERE score > 5000 
   OR time_seconds < 10
   OR difficulty NOT IN ('easy', 'medium', 'hard');

-- 2. Delete spam, XSS, and probe messages from global_messages
DELETE FROM public.global_messages 
WHERE message ILIKE '%ankur%' 
   OR message ILIKE '%spam%' 
   OR message ILIKE '%probe%' 
   OR message ILIKE '%xss%' 
   OR message LIKE '%<%' 
   OR message LIKE '%>%' 
   OR message LIKE '%rO0AB%'
   OR char_length(message) > 280;

-- 3. Delete rogue / hacker profiles (Cascade deletes any remaining linked records)
DELETE FROM public.profiles 
WHERE username ILIKE '%ankur%' 
   OR username ILIKE '%admin%' 
   OR username ILIKE '%hacker%' 
   OR username ILIKE '%probe%' 
   OR username ILIKE '%idor%' 
   OR username ILIKE '%xss%' 
   OR username LIKE '%<%' 
   OR username LIKE '%>%'
   OR char_length(trim(username)) < 2 
   OR char_length(trim(username)) > 30;

-- 4. Clean hacked legacy entries from daily_leaderboard (if table exists)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'daily_leaderboard') THEN
    DELETE FROM public.daily_leaderboard 
    WHERE score > 5000 
       OR time_seconds < 10 
       OR username ILIKE '%ankur%' 
       OR username ILIKE '%hacker%' 
       OR username ILIKE '%admin%' 
       OR username ILIKE '%test%' 
       OR username ILIKE '%victim%' 
       OR username ILIKE '%idor%' 
       OR username ILIKE '%crud%'
       OR username LIKE '%<%'
       OR username LIKE '%>%';
  END IF;
END $$;


-- ==============================================================================
-- PART 2: DATABASE INTEGRITY CONSTRAINTS
-- Prevents XSS tags, impossible game scores, and oversized payloads at the DB level
-- ==============================================================================

-- Profiles Constraints
ALTER TABLE public.profiles 
  DROP CONSTRAINT IF EXISTS check_username_length,
  DROP CONSTRAINT IF EXISTS check_username_no_tags,
  DROP CONSTRAINT IF EXISTS check_country_code;

ALTER TABLE public.profiles
  ADD CONSTRAINT check_username_length CHECK (char_length(trim(username)) BETWEEN 2 AND 25),
  ADD CONSTRAINT check_username_no_tags CHECK (username !~ '[<>]'),
  ADD CONSTRAINT check_country_code CHECK (char_length(country_code) <= 5);

-- Scores Constraints
ALTER TABLE public.scores 
  DROP CONSTRAINT IF EXISTS check_scores_difficulty,
  DROP CONSTRAINT IF EXISTS check_scores_time,
  DROP CONSTRAINT IF EXISTS check_scores_score;

ALTER TABLE public.scores
  ADD CONSTRAINT check_scores_difficulty CHECK (difficulty IN ('easy', 'medium', 'hard')),
  ADD CONSTRAINT check_scores_time CHECK (time_seconds BETWEEN 5 AND 86400),
  ADD CONSTRAINT check_scores_score CHECK (score BETWEEN 0 AND 4000);

-- Global Messages Constraints
ALTER TABLE public.global_messages 
  DROP CONSTRAINT IF EXISTS check_message_length,
  DROP CONSTRAINT IF EXISTS check_message_no_html;

ALTER TABLE public.global_messages
  ADD CONSTRAINT check_message_length CHECK (char_length(trim(message)) BETWEEN 1 AND 200),
  ADD CONSTRAINT check_message_no_html CHECK (message !~* '<[^>]+>');


-- ==============================================================================
-- PART 3: ROW LEVEL SECURITY (RLS) LOCKDOWN
-- Enforces zero-trust: Public anon key cannot directly inject rogue records
-- ==============================================================================

-- Enable RLS across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;

-- Drop all old permissive policies
DROP POLICY IF EXISTS "Allow public read access on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow public insert on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow public update on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow public delete on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow validated insert on profiles" ON public.profiles;

DROP POLICY IF EXISTS "Allow public read access on scores" ON public.scores;
DROP POLICY IF EXISTS "Allow public insert on scores" ON public.scores;
DROP POLICY IF EXISTS "Allow public update on scores" ON public.scores;
DROP POLICY IF EXISTS "Allow public delete on scores" ON public.scores;
DROP POLICY IF EXISTS "Allow verified insert on scores" ON public.scores;

DROP POLICY IF EXISTS "Allow public read access on global_messages" ON public.global_messages;
DROP POLICY IF EXISTS "Allow public insert on global_messages" ON public.global_messages;
DROP POLICY IF EXISTS "Allow public update on global_messages" ON public.global_messages;
DROP POLICY IF EXISTS "Allow public delete on global_messages" ON public.global_messages;
DROP POLICY IF EXISTS "Allow validated insert on global_messages" ON public.global_messages;

-- 1. PROFILES POLICIES
-- Anyone can view profiles (for displaying leaderboards & chat avatars)
CREATE POLICY "Allow public read access on profiles"
  ON public.profiles FOR SELECT
  USING (true);

-- Allow inserting or upserting ONLY with valid sanitized usernames
CREATE POLICY "Allow validated insert on profiles"
  ON public.profiles FOR INSERT
  WITH CHECK (
    char_length(trim(username)) BETWEEN 2 AND 25 
    AND username !~ '[<>]'
  );

-- 2. SCORES POLICIES
-- Anyone can view leaderboard scores
CREATE POLICY "Allow public read access on scores"
  ON public.scores FOR SELECT
  USING (true);

-- CRITICAL FIX: Scores can ONLY be inserted with strict bounds
CREATE POLICY "Allow verified insert on scores"
  ON public.scores FOR INSERT
  WITH CHECK (
    score BETWEEN 10 AND 3500 
    AND time_seconds >= 10 
    AND difficulty IN ('easy', 'medium', 'hard')
  );

-- 3. GLOBAL MESSAGES POLICIES
-- Anyone can read public messages
CREATE POLICY "Allow public read access on global_messages"
  ON public.global_messages FOR SELECT
  USING (true);

-- Messages must not contain HTML tags and must be bounded in length
CREATE POLICY "Allow validated insert on global_messages"
  ON public.global_messages FOR INSERT
  WITH CHECK (
    char_length(trim(message)) BETWEEN 1 AND 200 
    AND message !~* '<[^>]+>'
  );

-- Lock down versus tables if they exist
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'daily_leaderboard') THEN
    ALTER TABLE public.daily_leaderboard ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Public can read daily_leaderboard" ON public.daily_leaderboard;
    DROP POLICY IF EXISTS "Public can insert/update daily_leaderboard" ON public.daily_leaderboard;
    CREATE POLICY "Public can read daily_leaderboard" ON public.daily_leaderboard FOR SELECT USING (true);
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'versus_matches') THEN
    ALTER TABLE public.versus_matches ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Public can read versus_matches" ON public.versus_matches;
    DROP POLICY IF EXISTS "Public can insert versus_matches" ON public.versus_matches;
    CREATE POLICY "Public can read versus_matches" ON public.versus_matches FOR SELECT USING (true);
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'versus_leaderboard') THEN
    ALTER TABLE public.versus_leaderboard ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Public can read versus_leaderboard" ON public.versus_leaderboard;
    DROP POLICY IF EXISTS "Public can insert/update versus_leaderboard" ON public.versus_leaderboard;
    CREATE POLICY "Public can read versus_leaderboard" ON public.versus_leaderboard FOR SELECT USING (true);
  END IF;
END $$;


-- ==============================================================================
-- PART 4: PERFORMANCE INDEXES
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_scores_leaderboard 
  ON public.scores (created_at DESC, score DESC, time_seconds ASC);

CREATE INDEX IF NOT EXISTS idx_global_messages_created 
  ON public.global_messages (created_at DESC);

COMMIT;
