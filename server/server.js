// Entry point — run with `npm run dev` (or `npm start`)
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
app.set('trust proxy', 1); // Render / proxies: correct client IP + HTTPS handling

// CORS: CLIENT_URL may be one URL or a comma-separated list, e.g.
// CLIENT_URL=http://localhost:5173,https://eventbook.vercel.app
// This is the #1 deploy bug — a single hard-coded origin breaks the
// live site as soon as the frontend URL changes.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no Origin (curl, Postman, Render health check)
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error(`CORS blocked for origin ${origin}`));
    },
  })
);
app.use(express.json()); // parse JSON bodies

// Health check — works even before the DB is up
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) =>
  res.json({ name: 'EventBook API', status: 'ok', health: '/api/health' })
);

app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', require('./routes/events'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/admin', require('./routes/admin'));

// 404 for unknown API routes
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found' }));

const PORT = process.env.PORT || 5000;

// Start only after MongoDB connects. If it fails, print a clear message
// and stop — do NOT start a server that cannot serve data.
connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('\n❌ Could not start server: MongoDB connection failed.');
    console.error(`   ${err.message}`);
    console.error('   Fix: set MONGO_URI in server/.env (see server/.env.example)');
    console.error('   Local:  mongodb://127.0.0.1:27017/eventbook  (needs MongoDB running)');
    console.error('   Cloud:  a MongoDB Atlas connection string\n');
    process.exit(1);
  });
