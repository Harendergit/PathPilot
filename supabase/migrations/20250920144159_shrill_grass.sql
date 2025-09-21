/*
  # Create AI Career Advisor Database Schema

  1. New Tables
    - `user_profiles`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `full_name` (text)
      - `education_level` (text)
      - `field_of_study` (text)
      - `skills` (text array)
      - `interests` (text array)
      - `career_goals` (text)
      - `experience_years` (integer)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `job_matches`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `job_title` (text)
      - `company` (text)
      - `match_score` (integer)
      - `job_data` (jsonb)
      - `created_at` (timestamp)

    - `skill_analytics`
      - `id` (uuid, primary key)
      - `skill_name` (text)
      - `demand_score` (integer)
      - `trend_direction` (text)
      - `average_salary` (integer)
      - `updated_at` (timestamp)

    - `learning_progress`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `skill_name` (text)
      - `progress_percentage` (integer)
      - `started_at` (timestamp)
      - `completed_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  full_name text NOT NULL,
  education_level text,
  field_of_study text,
  skills text[] DEFAULT '{}',
  interests text[] DEFAULT '{}',
  career_goals text,
  experience_years integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create job_matches table
CREATE TABLE IF NOT EXISTS job_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  job_title text NOT NULL,
  company text NOT NULL,
  match_score integer NOT NULL CHECK (match_score >= 0 AND match_score <= 100),
  job_data jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create skill_analytics table
CREATE TABLE IF NOT EXISTS skill_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_name text UNIQUE NOT NULL,
  demand_score integer NOT NULL CHECK (demand_score >= 0 AND demand_score <= 100),
  trend_direction text NOT NULL CHECK (trend_direction IN ('up', 'down', 'stable')),
  change_percentage integer DEFAULT 0,
  average_salary integer,
  updated_at timestamptz DEFAULT now()
);

-- Create learning_progress table
CREATE TABLE IF NOT EXISTS learning_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  skill_name text NOT NULL,
  progress_percentage integer DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  UNIQUE(user_id, skill_name)
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_progress ENABLE ROW LEVEL SECURITY;

-- Create policies for user_profiles
CREATE POLICY "Users can read own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own profile"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create policies for job_matches
CREATE POLICY "Users can read own job matches"
  ON job_matches
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own job matches"
  ON job_matches
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create policies for skill_analytics (public read access)
CREATE POLICY "Anyone can read skill analytics"
  ON skill_analytics
  FOR SELECT
  TO authenticated
  USING (true);

-- Create policies for learning_progress
CREATE POLICY "Users can read own learning progress"
  ON learning_progress
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own learning progress"
  ON learning_progress
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own learning progress"
  ON learning_progress
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_job_matches_user_id ON job_matches(user_id);
CREATE INDEX IF NOT EXISTS idx_job_matches_match_score ON job_matches(match_score DESC);
CREATE INDEX IF NOT EXISTS idx_skill_analytics_demand_score ON skill_analytics(demand_score DESC);
CREATE INDEX IF NOT EXISTS idx_learning_progress_user_id ON learning_progress(user_id);

-- Insert sample skill analytics data
INSERT INTO skill_analytics (skill_name, demand_score, trend_direction, change_percentage, average_salary) VALUES
('Python', 95, 'up', 12, 120000),
('JavaScript', 92, 'up', 8, 105000),
('React', 90, 'up', 8, 110000),
('Machine Learning', 88, 'up', 25, 140000),
('Cloud Computing', 85, 'up', 15, 130000),
('Data Analysis', 82, 'up', 6, 105000),
('Node.js', 80, 'stable', 2, 115000),
('SQL', 78, 'stable', -1, 95000),
('Docker', 75, 'up', 18, 125000),
('Kubernetes', 72, 'up', 22, 135000)
ON CONFLICT (skill_name) DO UPDATE SET
  demand_score = EXCLUDED.demand_score,
  trend_direction = EXCLUDED.trend_direction,
  change_percentage = EXCLUDED.change_percentage,
  average_salary = EXCLUDED.average_salary,
  updated_at = now();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updating timestamps
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_skill_analytics_updated_at
  BEFORE UPDATE ON skill_analytics
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();