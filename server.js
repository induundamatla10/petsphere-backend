console.log("🔥 PETSPHERE SERVER STARTING...");

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

dotenv.config();

console.log("GROQ KEY EXISTS:", !!process.env.GROQ_API_KEY);
console.log("GROQ KEY PREFIX:", process.env.GROQ_API_KEY?.substring(0, 10));

const app = express();

// =========================
// MIDDLEWARE
// =========================
app.use(cors());
app.use(express.json());

// Logger
app.use((req, res, next) => {
  console.log(`📩 ${req.method} ${req.url}`);
  next();
});

// =========================
// SUPABASE CLIENT
// =========================
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

// =========================
// HEALTH CHECK
// =========================
app.get('/health', (req, res) => {
  console.log("✅ HEALTH HIT");
  res.json({ status: "🐾 PETSPHERE Backend is running!" });
});

// =========================
// ANIMALS API
// =========================
app.get('/api/animals', async (req, res) => {
  const { data, error } = await supabase.from('animals').select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// =========================
// DONATIONS API
// =========================
app.get('/api/donations', async (req, res) => {
  const { data, error } = await supabase.from('donations').select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// =========================
// RESCUES API
// =========================
app.get('/api/rescues', async (req, res) => {
  const { data, error } = await supabase.from('rescues').select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// =========================
// VETERINARY API
// =========================
app.get('/api/veterinary', async (req, res) => {
  const { data, error } = await supabase.from('vet_appointments').select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// =========================
// CLIENTS API
// =========================
app.get('/api/clients', async (req, res) => {
  const { data, error } = await supabase.from('clients').select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// =========================
// AUTH ROUTES
// =========================

// REGISTER
app.post('/api/auth/register', async (req, res) => {
  console.log("📝 REGISTER REQUEST:", req.body);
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
});

// LOGIN
app.post('/api/auth/login', async (req, res) => {
  console.log("🔐 LOGIN REQUEST:", req.body);
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required"
    });
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) return res.status(400).json({ error: error.message });
  res.json({
    message: 'Login successful',
    session: data.session,
    user: data.user
  });
});

// LOGOUT
app.post('/api/auth/logout', async (req, res) => {
  const { error } = await supabase.auth.signOut();
  if (error) return res.status(400).json({ error: error.message });
  res.json({ message: 'Logged out successfully' });
});

// =========================
// ADOPTIONS API
// =========================

// Submit adoption application
app.post('/api/adoptions', async (req, res) => {
  const {
    pet_id, pet_name, applicant_name, applicant_email,
    applicant_phone, applicant_address, has_yard,
    pet_experience, other_pets, reason
  } = req.body;

  const { data, error } = await supabase.from('adoptions').insert([{
    pet_id, pet_name, applicant_name, applicant_email,
    applicant_phone, applicant_address, has_yard,
    pet_experience, other_pets, reason
  }]);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: '✅ Adoption application submitted successfully!' });
});

// Get all adoptions
app.get('/api/adoptions', async (req, res) => {
  const { data, error } = await supabase
    .from('adoptions')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// =========================
// CLAUDE TEST ROUTE (replaces GEMINI TEST ROUTE)
// =========================
app.get('/api/test-claude', (req, res) => {
  res.json({
    keyExists: !!process.env.ANTHROPIC_API_KEY,
    keyPrefix: process.env.ANTHROPIC_API_KEY?.substring(0, 10)
  });
});


// =========================
// AI CHAT ROUTE
// =========================
app.use('/api/ai', require('./routes/ai.routes'));

// =========================
// SERVER START
// =========================
const PORT = 5000;

const server = app.listen(PORT, "127.0.0.1", () => {
  console.log(`🐾 SERVER RUNNING ON http://127.0.0.1:${PORT}`);
});

server.on("error", (err) => {
  console.error("SERVER ERROR:", err);
});

process.on("exit", (code) => {
  console.log("PROCESS EXITED WITH CODE:", code);
});

process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED REJECTION:", err);
});

setInterval(() => {
  console.log("SERVER HEARTBEAT");
}, 10000);