// Seed the database with demo users + 6 sample events.
// Run:  npm run seed   (from the server folder, with MONGO_URI set in .env)
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected, clearing old data...');
  await Promise.all([User.deleteMany(), Event.deleteMany(), Booking.deleteMany()]);

  // Demo accounts — all use password 123456 (see README)
  const [admin, organizer, user] = await User.create([
    { name: 'Admin', email: 'admin@eventbook.in', password: '123456', role: 'admin' },
    { name: 'Rahul Organizer', email: 'organizer@eventbook.in', password: '123456', role: 'organizer' },
    { name: 'Abhi User', email: 'user@eventbook.in', password: '123456', role: 'user' },
  ]);

  // 6 sample events in/around Lucknow. 5 approved, 1 pending (so the admin
  // has something to approve in the demo).
  const events = [
    { title: 'Lucknow Music Night — Live Concert', description: 'An evening of Bollywood and Sufi music with top artists, live under the open sky.', category: 'Concert', date: '2026-12-20T18:00:00', venue: 'Indira Gandhi Pratishthan', city: 'Lucknow', price: 499, totalSeats: 500 },
    { title: 'TechFest 2026 — SRMU Coding & Innovation Fest', description: 'Hackathon, robotics, AI workshops and a startup expo for students.', category: 'Tech Fest', date: '2027-01-15T09:00:00', venue: 'Shri Ramswaroop Memorial University', city: 'Lucknow', price: 199, totalSeats: 1000 },
    { title: 'Lucknow Super Giants vs Mumbai — T20 Cricket Match', description: 'IPL-style evening match at the Ekana Stadium. Cheer for the home team!', category: 'Sports', date: '2026-12-27T19:00:00', venue: 'Ekana Cricket Stadium', city: 'Lucknow', price: 799, totalSeats: 2000 },
    { title: 'Hasya Kavi Sammelan — Stand-up Comedy Night', description: 'A night of clean Hindi stand-up comedy and poetry with popular performers.', category: 'Comedy', date: '2027-01-05T18:30:00', venue: 'Sangeet Natak Akademi', city: 'Lucknow', price: 299, totalSeats: 300 },
    { title: 'Data Science Hands-on Workshop', description: 'Build a real ML project in a day — Python, Pandas and Power BI, laptops required.', category: 'Workshop', date: '2026-12-13T10:00:00', venue: 'Hazratganj Co-working Hub', city: 'Lucknow', price: 999, totalSeats: 60 },
    { title: 'Awadhi Food Fest — Taste of Lucknow', description: 'Kebabs, biryani, chaat and desserts from 30+ famous Lucknow food stalls.', category: 'Food Fest', date: '2026-12-26T12:00:00', venue: 'Ambedkar Park', city: 'Lucknow', price: 149, totalSeats: 800 },
  ];

  const created = await Event.create(
    events.map((e, i) => ({
      ...e, organizer: organizer._id, availableSeats: e.totalSeats,
      status: i === 5 ? 'pending' : 'approved', // Food Fest awaits admin approval
    }))
  );
  console.log(`Seeded ${created.length} events and 3 demo users.`);
  console.log('Logins (password 123456): admin@eventbook.in / organizer@eventbook.in / user@eventbook.in');
  await mongoose.disconnect();
};

seed().catch((err) => { console.error(err.message); process.exit(1); });
