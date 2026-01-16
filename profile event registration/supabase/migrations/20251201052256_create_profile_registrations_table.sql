/*
  # Create PROFILE Event Registration Table

  ## Overview
  This migration creates the complete database structure for the MSM Kerala PROFILE 
  event registration system, designed to handle 2000+ registrations efficiently.

  ## New Tables
    - `profile_registrations`
      - `id` (uuid, primary key) - Unique registration identifier
      - `created_at` (timestamptz) - Registration timestamp
      - `name` (text) - Participant's full name
      - `mobile` (text) - 10-digit mobile number
      - `email` (text, unique) - Email address (unique constraint)
      - `dob` (date) - Date of birth
      - `gender` (text) - Gender selection
      - `hear_about_us` (text) - Marketing source tracking
      - `institution_state` (text) - State where institution is located
      - `institute_district` (text) - District (for Kerala institutions)
      - `institute_name` (text) - Name of institution/college
      - `category_name` (text) - Academic category (e.g., Engineering, Medical)
      - `course_name` (text) - Specific course name
      - `year_of_graduation` (integer) - Expected graduation year
      - `native_dist` (text) - Native district in Kerala
      - `native_zone` (text) - Zone within native district
      - `place_town` (text) - Specific place or town

  ## Performance Optimizations
    - Unique index on email to prevent duplicate registrations
    - Indexes on frequently queried fields (state, category, district, zone)
    - Composite index on native_zone and native_dist for zone-based queries

  ## Security
    - Enable RLS on profile_registrations table
    - Policy allows anyone to insert registrations (public form)
    - Policy allows authenticated users to view all registrations (admin access)
*/

-- Create the registrations table
CREATE TABLE IF NOT EXISTS profile_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  
  -- Personal Details
  name text NOT NULL,
  mobile text NOT NULL,
  email text NOT NULL,
  dob date,
  gender text,
  hear_about_us text,
  
  -- Academic Details
  institution_state text,
  institute_district text,
  institute_name text,
  category_name text,
  course_name text,
  year_of_graduation integer,
  
  -- Native Location Details
  native_dist text,
  native_zone text,
  place_town text
);

-- Create unique constraint on email
CREATE UNIQUE INDEX IF NOT EXISTS idx_profile_unique_email 
  ON profile_registrations (email);

-- Create performance indexes for common queries
CREATE INDEX IF NOT EXISTS idx_profile_institution_state 
  ON profile_registrations (institution_state);

CREATE INDEX IF NOT EXISTS idx_profile_category_name 
  ON profile_registrations (category_name);

CREATE INDEX IF NOT EXISTS idx_profile_native_dist 
  ON profile_registrations (native_dist);

CREATE INDEX IF NOT EXISTS idx_profile_zone_district 
  ON profile_registrations (native_zone, native_dist);

CREATE INDEX IF NOT EXISTS idx_profile_created_at 
  ON profile_registrations (created_at DESC);

-- Enable Row Level Security
ALTER TABLE profile_registrations ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anyone to insert registrations (public registration form)
CREATE POLICY "Anyone can register for PROFILE event"
  ON profile_registrations
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Policy: Allow authenticated users to view all registrations (admin access)
CREATE POLICY "Authenticated users can view registrations"
  ON profile_registrations
  FOR SELECT
  TO authenticated
  USING (true);