/*
  # Add Attendance Tracking to Profile Registrations

  ## Overview
  This migration adds attendance tracking functionality to the profile_registrations table,
  enabling the admin dashboard to mark and track event attendance.

  ## Changes Made
    1. New Columns Added to `profile_registrations`
      - `attended` (boolean, default false) - Indicates if participant attended the event
      - `attended_at` (timestamptz, nullable) - Timestamp when attendance was marked
      - `attended_by` (text, nullable) - Username/identifier of admin who marked attendance

    2. Performance Optimization
      - Index on `attended` column for efficient filtering of attended/not-attended lists

    3. Security
      - RLS policy allowing authenticated users (admins) to update attendance fields
      - Existing policies remain unchanged for insert and select operations

  ## Instructions
    1. Open your Supabase project dashboard
    2. Go to SQL Editor: https://supabase.com/dashboard/project/qqpxzlbjpgpmtsiflyfn/sql
    3. Copy and paste this entire SQL script
    4. Click "Run" to execute the migration
    5. Verify the columns were added by checking the Table Editor

  ## Notes
    - All existing registrations will have `attended` set to false by default
    - The `attended_at` and `attended_by` columns will be null until attendance is marked
    - Admins can bulk-update attendance through the dashboard interface
    - This script is safe to run multiple times (uses IF NOT EXISTS checks)
*/

-- Add attendance tracking columns to profile_registrations table
DO $$
BEGIN
  -- Add attended column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profile_registrations' AND column_name = 'attended'
  ) THEN
    ALTER TABLE profile_registrations ADD COLUMN attended boolean DEFAULT false NOT NULL;
    RAISE NOTICE 'Added attended column';
  ELSE
    RAISE NOTICE 'Column attended already exists';
  END IF;

  -- Add attended_at column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profile_registrations' AND column_name = 'attended_at'
  ) THEN
    ALTER TABLE profile_registrations ADD COLUMN attended_at timestamptz;
    RAISE NOTICE 'Added attended_at column';
  ELSE
    RAISE NOTICE 'Column attended_at already exists';
  END IF;

  -- Add attended_by column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profile_registrations' AND column_name = 'attended_by'
  ) THEN
    ALTER TABLE profile_registrations ADD COLUMN attended_by text;
    RAISE NOTICE 'Added attended_by column';
  ELSE
    RAISE NOTICE 'Column attended_by already exists';
  END IF;
END $$;

-- Create index for efficient filtering by attendance status
CREATE INDEX IF NOT EXISTS idx_profile_attended
  ON profile_registrations (attended);

-- Add RLS policy to allow authenticated users to update attendance fields
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'profile_registrations'
    AND policyname = 'Authenticated users can update attendance'
  ) THEN
    CREATE POLICY "Authenticated users can update attendance"
      ON profile_registrations
      FOR UPDATE
      TO authenticated
      USING (true)
      WITH CHECK (true);
    RAISE NOTICE 'Created RLS policy for attendance updates';
  ELSE
    RAISE NOTICE 'RLS policy already exists';
  END IF;
END $$;
