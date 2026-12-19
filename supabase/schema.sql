-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  level INTEGER DEFAULT 1,
  xp INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 0,
  total_study_hours REAL DEFAULT 0
);

-- Grade Snapshots
CREATE TABLE grade_snapshots (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  grade TEXT NOT NULL,
  curriculum TEXT NOT NULL,
  stream TEXT,
  data JSONB DEFAULT '{}', -- stores tasks, study logs
  is_active BOOLEAN DEFAULT false
);

-- Tasks
CREATE TABLE tasks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  chapter TEXT NOT NULL,
  deadline TIMESTAMP WITH TIME ZONE,
  difficulty TEXT CHECK (difficulty IN ('Easy', 'Medium', 'Hard', 'Boss')),
  xp_value INTEGER,
  completed BOOLEAN DEFAULT false
);

-- Friendships
CREATE TABLE friendships (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_one_id UUID REFERENCES profiles(id),
  user_two_id UUID REFERENCES profiles(id),
  status TEXT CHECK (status IN ('pending', 'accepted')) DEFAULT 'pending'
);

-- Row Level Security (RLS) notes:
-- ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Users can view their own profile" ON profiles FOR SELECT USING (auth.uid() = id);
