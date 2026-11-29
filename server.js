console.log("🔥 PETSPHERE SERVER STARTING...");

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

dotenv.config();

console.log("GROQ KEY EXISTS:", !!process.env.GROQ_API_KEY);

const app = express();

// =========================
// MIDDLEWARE
// =========================
// Set FRONTEND_URL in Render (e.g. https://petsphere-care.netlify.app) to lock CORS down.
// If it is not set, all origins are allowed (fine while testing).
app.use(cors(process.env.FRONTEND_URL ? { origin: process.env.FRONTEND_URL } : {}));
app.use(express.json());

// Logger (method + url only, never request bodies)
app.use((req, res, next) => {
  console.log(`📩 ${req.method} ${req.url}`);
  next();
});

// =========================
// SUPABASE CLIENTS
// =========================
// 1) DATA client: secret key, bypasses RLS, never holds a user session.
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

// 2) AUTH client: publishable key, used ONLY for user login.
//    Keeping login separate stops a user's session from replacing the
//    secret key on the data client (this caused the RLS error on adoptions).
const supabaseAuth = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_PUBLISHABLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

// Helper: copy only the allowed fields from the request body
const pick = (obj, fields) =>
  fields.reduce((acc, f) => {
    if (obj[f] !== undefined) acc[f] = obj[f];
    return acc;
  }, {});

// =========================
// HEALTH CHECK
// =========================
app.get('/', (req, res) => {
  res.json({ status: "🐾 PETSPHERE Backend is running!" });
});

app.get('/health', (req, res) => {
  res.json({ status: "🐾 PETSPHERE Backend is running!" });
});

// =========================
// ANIMALS API
// =========================
app.get('/api/animals', async (req, res) => {
  try {
    const { data, error } = await supabase.from('animals').select('*');
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =========================
// DONATIONS API
// =========================
app.get('/api/donations', async (req, res) => {
  try {
    const { data, error } = await supabase.from('donations').select('*');
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save a donation record
// NOTE: change the field names below to match your Supabase "donations" columns
app.post('/api/donations', async (req, res) => {
  try {
    const record = pick(req.body, [
      'donor_name', 'donor_email', 'amount', 'purpose', 'message'
    ]);
    if (!record.amount) {
      return res.status(400).json({ error: 'Amount is required' });
    }
    const { error } = await supabase.from('donations').insert([record]);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ message: '💛 Donation recorded. Thank you!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =========================
// RESCUES API
// =========================
app.get('/api/rescues', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('rescues')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit a rescue / injured animal report
// NOTE: change the field names below to match your Supabase "rescues" columns
app.post('/api/rescues', async (req, res) => {
  try {
    const record = pick(req.body, [
      'animal_type', 'condition', 'location', 'description',
      'contact_number', 'image_url', 'reporter_name'
    ]);
    if (!record.location || !record.contact_number) {
      return res.status(400).json({ error: 'Location and contact number are required' });
    }
    const { error } = await supabase.from('rescues').insert([record]);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ message: '🆘 Rescue report submitted. Our team will respond soon!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =========================
// VETERINARY API
// =========================
app.get('/api/veterinary', async (req, res) => {
  try {
    const { data, error } = await supabase.from('vet_appointments').select('*');
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Book a vet appointment
// NOTE: change the field names below to match your Supabase "vet_appointments" columns
app.post('/api/veterinary', async (req, res) => {
  try {
    const record = pick(req.body, [
      'owner_name', 'owner_phone', 'pet_name', 'pet_type',
      'appointment_date', 'appointment_time', 'reason'
    ]);
    const { error } = await supabase.from('vet_appointments').insert([record]);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ message: '🏥 Appointment booked successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =========================
// CLIENTS API
// =========================
app.get('/api/clients', async (req, res) => {
  try {
    const { data, error } = await supabase.from('clients').select('*');
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =========================
// AUTH ROUTES
// =========================

// REGISTER (uses the secret-key data client for admin.createUser)
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name }
    });

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'User registered successfully', user: data.user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOGIN (uses the separate auth client)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const { data, error } = await supabaseAuth.auth.signInWithPassword({
      email,
      password
    });

    if (error) return res.status(400).json({ error: error.message });
    res.json({
      message: 'Login successful',
      session: data.session,
      user: data.user
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOGOUT (the server keeps no session, so the browser just discards its token)
app.post('/api/auth/logout', async (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

// =========================
// ADOPTIONS API
// =========================

// Submit adoption application
app.post('/api/adoptions', async (req, res) => {
  try {
    const record = pick(req.body, [
      'pet_id', 'pet_name', 'applicant_name', 'applicant_email',
      'applicant_phone', 'applicant_address', 'has_yard',
      'pet_experience', 'other_pets', 'reason'
    ]);

    const { error } = await supabase.from('adoptions').insert([record]);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ message: '✅ Adoption application submitted successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all adoptions
// NOTE: this is public right now. Add admin authentication before real use.
// Get all adoptions (admin only: send header "x-admin-key")
app.get('/api/adoptions', async (req, res) => {
  try {
    if (!process.env.ADMIN_KEY || req.headers['x-admin-key'] !== process.env.ADMIN_KEY) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const { data, error } = await supabase
      .from('adoptions')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =========================
// AI CHAT ROUTE
// =========================
app.use('/api/ai', require('./routes/ai.routes'));

// =========================
// 404 + ERROR HANDLER
// =========================
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// =========================
// SERVER START (Render-ready)
// =========================
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`🐾 SERVER RUNNING ON port ${PORT}`);
});

server.on("error", (err) => {
  console.error("SERVER ERROR:", err);
});

process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED REJECTION:", err);
});