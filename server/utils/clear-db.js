require('dotenv').config();
const supabase = require('../config/supabase');

const clearDb = async () => {
  console.log('🧹 Clearing demo data from database...');

  try {
    // Order matters to avoid foreign key constraint errors
    // Even though we have CASCADE, it's safer to delete child records first
    const tables = [
      'feedback',
      'registrations',
      'notifications',
      'events',
      'users',
      'venues',
      'categories'
    ];

    for (const table of tables) {
      process.stdout.write(`  Clearing ${table}... `);
      
      // .neq with a dummy UUID will match all rows since no id will equal this
      const { data, error } = await supabase
        .from(table)
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');
        
      if (error) {
        console.error(`❌ Error: ${error.message}`);
      } else {
        console.log(`✅ Done`);
      }
    }
    
    console.log('\n✨ Database is now empty and ready for fresh data!');
  } catch (error) {
    console.error('\n❌ Failed to clear database:', error);
  }
  
  process.exit(0);
};

clearDb();
