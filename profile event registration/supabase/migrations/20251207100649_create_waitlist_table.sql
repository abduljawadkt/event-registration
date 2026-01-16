/*
  # Create waitlist table

  1. New Tables
    - `waitlist`
      - `id` (uuid, primary key) - Unique identifier for each waitlist entry
      - `email` (text, unique, not null) - Email address of the person joining the waitlist
      - `created_at` (timestamptz) - Timestamp when the entry was created
  
  2. Security
    - Enable RLS on `waitlist` table
    - Add policy for anonymous users to insert their email (write-only access)
    - Add policy for authenticated users to read all waitlist entries (admin access)
  
  3. Notes
    - Email must be unique to prevent duplicate entries
    - Anonymous users can only insert, not read
    - This allows public waitlist signup without exposing emails
*/

CREATE TABLE IF NOT EXISTS waitlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can join waitlist"
  ON waitlist
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view waitlist"
  ON waitlist
  FOR SELECT
  TO authenticated
  USING (true);
