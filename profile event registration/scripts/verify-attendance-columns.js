import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '..', '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  console.error('Please check your .env file has VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function verifyColumns() {
  console.log('🔍 Checking attendance tracking columns...\n');

  try {
    // Try to fetch a single record to check if columns exist
    const { data, error } = await supabase
      .from('profile_registrations')
      .select('id, attended, attended_at, attended_by')
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('❌ Error checking columns:', error.message);
      console.error('\n📋 Required action:');
      console.error('The attendance columns (attended, attended_at, attended_by) are missing.');
      console.error('\nPlease run the migration:');
      console.error('1. Open your Supabase SQL Editor');
      console.error('2. Copy the contents of add-attendance-migration.sql');
      console.error('3. Paste and execute in the SQL Editor');
      process.exit(1);
    }

    console.log('✅ All attendance columns exist!');
    console.log('\nColumn check results:');
    console.log('  - attended: ✓');
    console.log('  - attended_at: ✓');
    console.log('  - attended_by: ✓');

    if (data) {
      console.log('\nSample data:', {
        id: data.id,
        attended: data.attended ?? 'null',
        attended_at: data.attended_at ?? 'null',
        attended_by: data.attended_by ?? 'null'
      });
    } else {
      console.log('\nNo registration data found yet.');
    }

    // Check total registrations and attendance count
    const { count: totalCount } = await supabase
      .from('profile_registrations')
      .select('*', { count: 'exact', head: true });

    const { count: attendedCount } = await supabase
      .from('profile_registrations')
      .select('*', { count: 'exact', head: true })
      .eq('attended', true);

    console.log('\n📊 Current statistics:');
    console.log(`  Total registrations: ${totalCount ?? 0}`);
    console.log(`  Marked as attended: ${attendedCount ?? 0}`);
    console.log(`  Not yet attended: ${(totalCount ?? 0) - (attendedCount ?? 0)}`);

    console.log('\n✅ Everything looks good! Your attendance tracking is ready to use.');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
    process.exit(1);
  }
}

verifyColumns();
