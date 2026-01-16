import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

// Load environment variables
config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function addAttendanceColumns() {
  console.log('Adding attendance tracking columns to profile_registrations table...\n');

  const migrationSQL = `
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
  `;

  try {
    const { data, error } = await supabase.rpc('exec_sql', { sql: migrationSQL });

    if (error) {
      console.error('Error applying migration:', error.message);
      console.log('\nNote: You may need to run this SQL directly in the Supabase SQL Editor:');
      console.log('https://supabase.com/dashboard/project/qqpxzlbjpgpmtsiflyfn/sql\n');
      console.log(migrationSQL);
      process.exit(1);
    }

    console.log('✓ Migration applied successfully!');
    console.log('\nAttendance tracking columns have been added:');
    console.log('  - attended (boolean, default false)');
    console.log('  - attended_at (timestamptz, nullable)');
    console.log('  - attended_by (text, nullable)');
    console.log('\nThe attendance marking system is now ready to use!');

  } catch (err) {
    console.error('Unexpected error:', err.message);
    console.log('\nPlease run this SQL directly in the Supabase SQL Editor:');
    console.log('https://supabase.com/dashboard/project/qqpxzlbjpgpmtsiflyfn/sql\n');
    console.log(migrationSQL);
    process.exit(1);
  }
}

addAttendanceColumns();
