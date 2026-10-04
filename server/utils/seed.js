require('dotenv').config();
const bcrypt = require('bcryptjs');
const supabase = require('../config/supabase');

const seed = async () => {
  console.log('🌱 Seeding database...\n');

  try {
    // ---- Categories ----
    console.log('Creating categories...');
    const categoriesData = [
      { name: 'Technical', icon: '💻' },
      { name: 'Cultural', icon: '🎭' },
      { name: 'Sports', icon: '⚽' },
      { name: 'Workshop', icon: '🔧' },
      { name: 'Seminar', icon: '📚' },
    ];

    const { data: categories } = await supabase
      .from('categories')
      .upsert(categoriesData, { onConflict: 'name' })
      .select('*');
    console.log(`  ✅ ${categories.length} categories created`);

    // ---- Venues ----
    console.log('Creating venues...');
    const venuesData = [
      { name: 'Main Auditorium', capacity: 500, location: 'Block A, Ground Floor' },
      { name: 'Seminar Hall 1', capacity: 150, location: 'Block B, 2nd Floor' },
      { name: 'Open Air Theatre', capacity: 1000, location: 'Central Lawn' },
    ];

    let venues;
    const { data: insertedVenues, error: venueErr } = await supabase
      .from('venues')
      .insert(venuesData)
      .select('*');
    if (venueErr) {
      console.log('  ⚠  Venues may already exist, fetching...');
      const { data: existingVenues } = await supabase.from('venues').select('*');
      venues = existingVenues;
    } else {
      venues = insertedVenues;
    }
    console.log(`  ✅ ${venues.length} venues ready`);

    // ---- Users ----
    console.log('Creating users...');
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash('password123', salt);

    const usersData = [
      // Admin
      { name: 'Admin User', email: 'admin@college.edu', password_hash: passwordHash, role: 'admin', department: 'Administration' },
      // Organizers
      { name: 'Tech Club', email: 'techclub@college.edu', password_hash: passwordHash, role: 'organizer', department: 'CSE' },
      { name: 'Cultural Committee', email: 'cultural@college.edu', password_hash: passwordHash, role: 'organizer', department: 'Arts' },
      // Students
      { name: 'Alice Johnson', email: 'alice@college.edu', password_hash: passwordHash, role: 'student', department: 'CSE', year: 2 },
      { name: 'Bob Smith', email: 'bob@college.edu', password_hash: passwordHash, role: 'student', department: 'ECE', year: 3 },
      { name: 'Carol Williams', email: 'carol@college.edu', password_hash: passwordHash, role: 'student', department: 'ME', year: 1 },
      { name: 'David Brown', email: 'david@college.edu', password_hash: passwordHash, role: 'student', department: 'CSE', year: 4 },
      { name: 'Eva Davis', email: 'eva@college.edu', password_hash: passwordHash, role: 'student', department: 'EEE', year: 2 },
      { name: 'Frank Miller', email: 'frank@college.edu', password_hash: passwordHash, role: 'student', department: 'Civil', year: 3 },
      { name: 'Grace Wilson', email: 'grace@college.edu', password_hash: passwordHash, role: 'student', department: 'IT', year: 1 },
      { name: 'Henry Taylor', email: 'henry@college.edu', password_hash: passwordHash, role: 'student', department: 'CSE', year: 2 },
      { name: 'Ivy Anderson', email: 'ivy@college.edu', password_hash: passwordHash, role: 'student', department: 'ECE', year: 4 },
      { name: 'Jack Thomas', email: 'jack@college.edu', password_hash: passwordHash, role: 'student', department: 'ME', year: 3 },
    ];

    const { data: users } = await supabase
      .from('users')
      .upsert(usersData, { onConflict: 'email' })
      .select('id, name, email, role');
    console.log(`  ✅ ${users.length} users created`);

    const admin = users.find(u => u.role === 'admin');
    const organizers = users.filter(u => u.role === 'organizer');
    const students = users.filter(u => u.role === 'student');

    // ---- Events ----
    console.log('Creating events...');
    const now = new Date();
    const futureDate = (days) => {
      const d = new Date(now);
      d.setDate(d.getDate() + days);
      return d.toISOString().split('T')[0];
    };
    const pastDate = (days) => {
      const d = new Date(now);
      d.setDate(d.getDate() - days);
      return d.toISOString().split('T')[0];
    };

    const eventsData = [
      {
        title: 'Hackathon 2025',
        description: 'A 24-hour hackathon where teams compete to build innovative solutions to real-world problems. Mentors from top tech companies will be available. Prizes worth ₹50,000!',
        category_id: categories[0].id,
        date: futureDate(14),
        start_time: '09:00',
        end_time: '09:00',
        venue_id: venues[0].id,
        organizer_id: organizers[0].id,
        capacity: 200,
        fee: 0,
        status: 'approved',
      },
      {
        title: 'Web Development Workshop',
        description: 'Learn modern web development with React, Node.js, and databases. Hands-on sessions with industry experts. Bring your laptop!',
        category_id: categories[3].id,
        date: futureDate(7),
        start_time: '10:00',
        end_time: '16:00',
        venue_id: venues[1].id,
        organizer_id: organizers[0].id,
        capacity: 100,
        fee: 100,
        status: 'approved',
      },
      {
        title: 'Annual Cultural Fest — Utsav',
        description: 'The biggest cultural event of the year! Dance, music, drama, and art competitions across 3 days. Celebrity performances on the final night.',
        category_id: categories[1].id,
        date: futureDate(21),
        start_time: '17:00',
        end_time: '22:00',
        venue_id: venues[2].id,
        organizer_id: organizers[1].id,
        capacity: 800,
        fee: 0,
        status: 'approved',
      },
      {
        title: 'AI & Machine Learning Seminar',
        description: 'Guest lecture by Dr. Priya Sharma on the latest advances in AI and machine learning. Q&A session included.',
        category_id: categories[4].id,
        date: futureDate(5),
        start_time: '14:00',
        end_time: '16:30',
        venue_id: venues[1].id,
        organizer_id: organizers[0].id,
        capacity: 120,
        fee: 0,
        status: 'approved',
      },
      {
        title: 'Inter-department Cricket Tournament',
        description: 'Annual cricket tournament between all departments. Form your teams and register early! Trophies and cash prizes for top 3 teams.',
        category_id: categories[2].id,
        date: futureDate(10),
        start_time: '07:00',
        end_time: '18:00',
        venue_id: venues[2].id,
        organizer_id: organizers[1].id,
        capacity: 300,
        fee: 50,
        status: 'approved',
      },
      {
        title: 'Cybersecurity Workshop',
        description: 'Hands-on ethical hacking and cybersecurity workshop. Learn about penetration testing, CTFs, and defensive security practices.',
        category_id: categories[3].id,
        date: futureDate(28),
        start_time: '10:00',
        end_time: '17:00',
        venue_id: venues[1].id,
        organizer_id: organizers[0].id,
        capacity: 80,
        fee: 200,
        status: 'pending',
      },
      {
        title: 'Classical Music Night',
        description: 'An evening of Indian classical music featuring renowned sitar player Rajesh Verma. Open to all music enthusiasts.',
        category_id: categories[1].id,
        date: futureDate(3),
        start_time: '18:00',
        end_time: '21:00',
        venue_id: venues[0].id,
        organizer_id: organizers[1].id,
        capacity: 400,
        fee: 0,
        status: 'approved',
      },
      {
        title: 'Startup Pitch Competition',
        description: 'Present your startup idea to a panel of investors and mentors. Top 3 pitches win seed funding and incubation support.',
        category_id: categories[0].id,
        date: futureDate(18),
        start_time: '11:00',
        end_time: '17:00',
        venue_id: venues[0].id,
        organizer_id: organizers[0].id,
        capacity: 150,
        fee: 0,
        status: 'approved',
      },
    ];

    const { data: events } = await supabase
      .from('events')
      .insert(eventsData)
      .select('id, title');
    console.log(`  ✅ ${events.length} events created`);

    // ---- Registrations ----
    console.log('Creating sample registrations...');
    const registrations = [];
    // Register first 5 students for first 3 events
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < Math.min(5, students.length); j++) {
        registrations.push({
          event_id: events[i].id,
          user_id: students[j].id,
          status: 'registered',
        });
      }
    }

    const { data: regs } = await supabase
      .from('registrations')
      .insert(registrations)
      .select('id');
    console.log(`  ✅ ${regs.length} registrations created`);

    console.log('\n✨ Seeding complete!\n');
    console.log('Login credentials (all users):');
    console.log('  Password: password123');
    console.log('\nAdmin:     admin@college.edu');
    console.log('Organizer: techclub@college.edu');
    console.log('Organizer: cultural@college.edu');
    console.log('Student:   alice@college.edu');
    console.log('Student:   bob@college.edu');
    console.log('  (and 8 more students)\n');

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    console.error(error);
    process.exit(1);
  }

  process.exit(0);
};

seed();
