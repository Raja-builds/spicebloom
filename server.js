const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// DB helpers
const DB_PATH = path.join(__dirname, 'data/db.json');
function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}
function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ───── PUBLIC ROUTES ─────

// Home
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public/index.html')));

// Menu API
app.get('/api/menu', (req, res) => {
  const db = readDB();
  res.json(db.menu);
});

// Reservation submit
app.post('/api/reservation', (req, res) => {
  const { name, email, phone, date, time, guests, message } = req.body;
  if (!name || !email || !date || !time || !guests) {
    return res.status(400).json({ error: 'Please fill all required fields.' });
  }
  const db = readDB();
  const reservation = {
    id: Date.now(),
    name, email, phone, date, time,
    guests: parseInt(guests),
    message: message || '',
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  db.reservations.push(reservation);
  writeDB(db);
  res.json({ success: true, message: 'Reservation received! We will confirm shortly.' });
});

// Contact submit
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const db = readDB();
  db.messages.push({
    id: Date.now(),
    name, email, message,
    createdAt: new Date().toISOString(),
    read: false
  });
  writeDB(db);
  res.json({ success: true, message: 'Message sent! We will get back to you soon.' });
});

// ───── ADMIN ROUTES ─────

const ADMIN_PASS = 'spicebloom2024';

function adminAuth(req, res, next) {
  const token = req.headers['x-admin-token'];
  if (token !== ADMIN_PASS) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASS) res.json({ success: true, token: ADMIN_PASS });
  else res.status(401).json({ error: 'Wrong password' });
});

app.get('/api/admin/reservations', adminAuth, (req, res) => {
  res.json(readDB().reservations);
});

app.patch('/api/admin/reservations/:id', adminAuth, (req, res) => {
  const db = readDB();
  const idx = db.reservations.findIndex(r => r.id == req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.reservations[idx].status = req.body.status;
  writeDB(db);
  res.json({ success: true });
});

app.delete('/api/admin/reservations/:id', adminAuth, (req, res) => {
  const db = readDB();
  db.reservations = db.reservations.filter(r => r.id != req.params.id);
  writeDB(db);
  res.json({ success: true });
});

app.get('/api/admin/messages', adminAuth, (req, res) => {
  res.json(readDB().messages);
});

app.patch('/api/admin/messages/:id/read', adminAuth, (req, res) => {
  const db = readDB();
  const idx = db.messages.findIndex(m => m.id == req.params.id);
  if (idx !== -1) db.messages[idx].read = true;
  writeDB(db);
  res.json({ success: true });
});

app.delete('/api/admin/messages/:id', adminAuth, (req, res) => {
  const db = readDB();
  db.messages = db.messages.filter(m => m.id != req.params.id);
  writeDB(db);
  res.json({ success: true });
});

app.get('/api/admin/menu', adminAuth, (req, res) => res.json(readDB().menu));

app.post('/api/admin/menu', adminAuth, (req, res) => {
  const db = readDB();
  const item = { id: Date.now(), ...req.body };
  db.menu.push(item);
  writeDB(db);
  res.json({ success: true, item });
});

app.put('/api/admin/menu/:id', adminAuth, (req, res) => {
  const db = readDB();
  const idx = db.menu.findIndex(i => i.id == req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.menu[idx] = { ...db.menu[idx], ...req.body };
  writeDB(db);
  res.json({ success: true });
});

app.delete('/api/admin/menu/:id', adminAuth, (req, res) => {
  const db = readDB();
  db.menu = db.menu.filter(i => i.id != req.params.id);
  writeDB(db);
  res.json({ success: true });
});

app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public/admin.html')));

app.listen(PORT, () => console.log(`🌿 SpiceBloom running at http://localhost:${PORT}`));
