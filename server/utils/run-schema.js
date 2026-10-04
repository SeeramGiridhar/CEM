require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function runSchema() {
  console.log('📦 Running schema.sql against Supabase...\n');

  const schemaPath = path.join(__dirname, '..', 'config', 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf-8');

  // Split by semicolons and run each statement
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  for (const stmt of statements) {
    try {
      const { error } = await supabase.rpc('exec_sql', { query: stmt + ';' });
      if (error) {
        // Try direct SQL via REST if rpc doesn't work
        throw error;
      }
    } catch (err) {
      // Log but continue - some statements might already be applied
      console.log(`  ⚠  Statement skipped or already applied: ${stmt.substring(0, 60)}...`);
    }
  }

  console.log('\n✅ Schema setup attempted. If tables already exist, this is fine.');
  console.log('💡 If this is your first time, please run schema.sql directly in Supabase SQL Editor.');
  process.exit(0);
}

runSchema();
