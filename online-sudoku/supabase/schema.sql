-- ==============================================================================
-- SUDOKU KING: HARDENED SUPABASE DATABASE SCHEMA
-- Row Level Security (RLS) & Anti-Tamper Constraints Enabled
-- ==============================================================================

-- 1. Create Profiles Table (if it doesn't exist)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY,
  username TEXT NOT NULL,
  country_code TEXT DEFAULT 'UN',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT check_username_length CHECK (char_length(trim(username)) BETWEEN 2 AND 25),
  CONSTRAINT check_username_no_tags CHECK (username !~ '[<>]'),
  CONSTRAINT check_country_code CHECK (char_length(country_code) <= 5)
);

-- 2. Create Global Messages Table
CREATE TABLE IF NOT EXISTS public.global_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT check_message_length CHECK (char_length(trim(message)) BETWEEN 1 AND 200),
  CONSTRAINT check_message_no_html CHECK (message !~* '<[^>]+>')
);

-- 3. Create Scores Table (for Leaderboard)
CREATE TABLE IF NOT EXISTS public.scores (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  difficulty TEXT NOT NULL,
  time_seconds INTEGER NOT NULL,
  score INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT check_scores_difficulty CHECK (difficulty IN ('easy', 'medium', 'hard')),
  CONSTRAINT check_scores_time CHECK (time_seconds BETWEEN 5 AND 86400),
  CONSTRAINT check_scores_score CHECK (score BETWEEN 0 AND 4000)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_scores_leaderboard 
  ON public.scores (created_at DESC, score DESC, time_seconds ASC);

CREATE INDEX IF NOT EXISTS idx_global_messages_created 
  ON public.global_messages (created_at DESC);

-- Turn on Realtime for global_messages and scores
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'global_messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.global_messages;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'scores'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.scores;
  END IF;
END $$;

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;

-- Drop old policies if re-running
DROP POLICY IF EXISTS "Allow public read access on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow public insert on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow validated insert on profiles" ON public.profiles;

DROP POLICY IF EXISTS "Allow public read access on global_messages" ON public.global_messages;
DROP POLICY IF EXISTS "Allow public insert on global_messages" ON public.global_messages;
DROP POLICY IF EXISTS "Allow validated insert on global_messages" ON public.global_messages;

DROP POLICY IF EXISTS "Allow public read access on scores" ON public.scores;
DROP POLICY IF EXISTS "Allow public insert on scores" ON public.scores;
DROP POLICY IF EXISTS "Allow verified insert on scores" ON public.scores;

-- Safe Read Policies (Public Leaderboard & Chat)
CREATE POLICY "Allow public read access on profiles" 
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Allow public read access on global_messages" 
  ON public.global_messages FOR SELECT USING (true);

CREATE POLICY "Allow public read access on scores" 
  ON public.scores FOR SELECT USING (true);

-- Validated Insert Policies (Prevents arbitrary injection)
CREATE POLICY "Allow validated insert on profiles" 
  ON public.profiles FOR INSERT 
  WITH CHECK (
    char_length(trim(username)) BETWEEN 2 AND 25 
    AND username !~ '[<>]'
  );

CREATE POLICY "Allow validated insert on global_messages" 
  ON public.global_messages FOR INSERT 
  WITH CHECK (
    char_length(trim(message)) BETWEEN 1 AND 200 
    AND message !~* '<[^>]+>'
  );

CREATE POLICY "Allow verified insert on scores" 
  ON public.scores FOR INSERT 
  WITH CHECK (
    score BETWEEN 10 AND 3500 
    AND time_seconds >= 10 
    AND difficulty IN ('easy', 'medium', 'hard')
  );
