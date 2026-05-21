const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const DATA_FILE = path.join(__dirname, 'data', 'responses.json');
const USERS_FILE = path.join(__dirname, 'data', 'users.json');

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ---- DATA PERSISTENCE ----
function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function loadJSON(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch { return fallback; }
}

function saveJSON(filePath, data) {
  ensureDir(filePath);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ---- USERS ----
function initUsers() {
  const users = loadJSON(USERS_FILE, null);
  if (users) return users;
  const defaultUsers = [
    { id: 1, username: 'conservateur', password: hash('forets2024'), role: 'conservateur', label: 'Conservateur' },
    { id: 2, username: 'admin',        password: hash('admin2024'),  role: 'admin',        label: 'Administrateur' },
    { id: 3, username: 'superviseur',  password: hash('super2024'),  role: 'superviseur',  label: 'Superviseur' },
  ];
  saveJSON(USERS_FILE, defaultUsers);
  return defaultUsers;
}

function hash(str) {
  return crypto.createHash('sha256').update(str).digest('hex');
}

const USERS = initUsers();

// ---- AUTH MIDDLEWARE ----
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentification requise' });
  }
  try {
    req.user = jwt.verify(header.slice(7), JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }
}

// optional auth — attaches user if token present, otherwise continues
function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try { req.user = jwt.verify(header.slice(7), JWT_SECRET); }
    catch { /* ignore */ }
  }
  next();
}

// ---- AUTH ROUTES ----
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Identifiant et mot de passe requis' });
  }
  const user = USERS.find(u => u.username === username && u.password === hash(password));
  if (!user) {
    return res.status(401).json({ error: 'Identifiants incorrects' });
  }
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role, label: user.label },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
  res.json({ token, user: { username: user.username, role: user.role, label: user.label } });
});

app.get('/api/auth/verify', authMiddleware, (req, res) => {
  res.json({ valid: true, user: req.user });
});

// ---- EVALUATIONS ROUTES ----
app.post('/api/evaluations', (req, res) => {
  const body = req.body;
  const required = ['c1','c2','c3','c4','c5','c6','c7','c8','c9','c10','c11','c12','recommend'];
  for (const key of required) {
    if (body[key] === undefined || body[key] === null) {
      return res.status(400).json({ error: `Champ manquant : ${key}` });
    }
  }
  const evaluation = {
    id: Date.now().toString(36) + '-' + crypto.randomBytes(4).toString('hex'),
    timestamp: new Date().toISOString(),
    c1: Number(body.c1), c2: Number(body.c2), c3: Number(body.c3),
    c4: Number(body.c4), c5: Number(body.c5), c6: Number(body.c6),
    c7: Number(body.c7), c8: Number(body.c8), c9: Number(body.c9),
    c10: Number(body.c10), c11: Number(body.c11), c12: Number(body.c12),
    recommend: body.recommend,
    remarks: body.remarks || '',
    lang: body.lang || 'fr',
  };
  const responses = loadJSON(DATA_FILE, []);
  responses.push(evaluation);
  saveJSON(DATA_FILE, responses);
  res.status(201).json({ success: true, id: evaluation.id });
});

app.get('/api/evaluations', authMiddleware, (req, res) => {
  const responses = loadJSON(DATA_FILE, []);
  const { lang } = req.query;
  let filtered = responses;
  if (lang && lang !== 'all') {
    filtered = responses.filter(r => r.lang === lang);
  }
  res.json({ total: filtered.length, all: filtered.length, data: filtered });
});

app.delete('/api/evaluations', authMiddleware, (req, res) => {
  if (req.user.role === 'superviseur') {
    return res.status(403).json({ error: 'Accès refusé : seuls les administrateurs peuvent supprimer' });
  }
  saveJSON(DATA_FILE, []);
  res.json({ success: true, message: 'Toutes les évaluations ont été supprimées' });
});

// ---- SERVE FRONTEND ----
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
  console.log(`📋 Formulaire : http://localhost:${PORT}`);
  console.log(`📊 Dashboard  : http://localhost:${PORT}/dashboard.html`);
});
