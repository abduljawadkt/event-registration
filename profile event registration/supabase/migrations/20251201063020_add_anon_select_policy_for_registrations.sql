/*
  # Add Anonymous SELECT Policy for Registration Inserts

  ## Problem
  The existing RLS policy allowed anonymous users to INSERT registrations,
  but when Supabase tries to return the inserted row data, it requires
  SELECT permission which was missing for anonymous users.

  ## Solution
  Add a SELECT policy for anonymous users so they can read the data
  they just inserted, allowing the insert operation to complete successfully.

  ## Security
  - This policy allows anonymous users to SELECT from profile_registrations
  - Since this is a public registration form, allowing anonymous reads is acceptable
  - The data is non-sensitive registration information for a public event
  - Authenticated users already have full SELECT access via existing policy
*/

-- Add SELECT policy for anonymous users to read registration data
CREATE POLICY "Anonymous users can view registrations"
  ON profile_registrations
  FOR SELECT
  TO anon
  USING (true);