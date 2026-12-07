import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import { read, save } from './db.js';
import { mountWebsite } from './website.js';
import { optimizeImage } from './images.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret-in-production';
const UPLOAD_DIR = path.resolve(__dirname, '../uploads');
// The website's public folder holds the original template images (/images/...).
// Serving it here lets the admin panel preview them too.
const SITE_PUBLIC = path.resolve(__dirname, '../../website/public');

const CONTENT_KEYS = ['settings', 'navigation', 'home', 'about', 'industriesPage', 'contactPage', 'reviews'];
const COLLECTIONS = ['services', 'testimonials', 'clients', 'industries'];

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
app.set('trust proxy', true); // correct https:// URLs behind Nginx / a hosting proxy
app.disable('x-powered-by');
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/site-uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));
app.use('/images', express.static(path.join(SITE_PUBLIC, 'images'), { maxAge: '7d' }));

const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ---------------- Auth ----------------
function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

app.post('/site-api/auth/login', (req, res) => {
  const { username = '', password = '' } = req.body || {};
  const user = read().users.find((u) => u.username.toLowerCase() === String(username).toLowerCase());
  if (!user || !bcrypt.compareSync(String(password), user.password)) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  const token = jwt.sign({ id: user.id, username: user.username, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, username: user.username, name: user.name } });
});

app.get('/site-api/auth/me', auth, (req, res) => res.json({ user: req.user }));

app.post('/site-api/auth/password', auth, wrap(async (req, res) => {
  const { currentPassword, newPassword, name, username } = req.body || {};
  const user = read().users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (!bcrypt.compareSync(String(currentPassword || ''), user.password)) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }
  if (newPassword) {
    if (String(newPassword).length < 6) return res.status(400).json({ error: 'New password must be at least 6 characters' });
    user.password = bcrypt.hashSync(String(newPassword), 10);
  }
  if (name) user.name = String(name);
  if (username) user.username = String(username);
  await save();
  res.json({ ok: true, user: { id: user.id, username: user.username, name: user.name } });
}));

// ---------------- Public site bundle ----------------
// One request gives the website everything shared by every page (header, footer, testimonials, clients).
function siteBundle() {
  const db = read();
  const pub = (list) => list.filter((x) => x.published !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return {
    settings: db.content.settings,
    navigation: db.content.navigation,
    reviews: db.content.reviews,
    testimonials: pub(db.collections.testimonials),
    clients: pub(db.collections.clients),
  };
}
app.get('/site-api/site', (req, res) => res.json(siteBundle()));

// ---------------- Content singletons ----------------
app.get('/site-api/content/:key', (req, res) => {
  if (!CONTENT_KEYS.includes(req.params.key)) return res.status(404).json({ error: 'Not found' });
  res.json(read().content[req.params.key]);
});

app.put('/site-api/content/:key', auth, wrap(async (req, res) => {
  if (!CONTENT_KEYS.includes(req.params.key)) return res.status(404).json({ error: 'Not found' });
  read().content[req.params.key] = req.body;
  await save();
  res.json(req.body);
}));

// ---------------- Collections ----------------
function collection(req, res) {
  if (!COLLECTIONS.includes(req.params.name)) {
    res.status(404).json({ error: 'Not found' });
    return null;
  }
  return read().collections[req.params.name];
}

// Logged-in admins see drafts too; visitors only see published items.
function isAdmin(req) {
  try {
    jwt.verify((req.headers.authorization || '').replace(/^Bearer\s+/i, ''), JWT_SECRET);
    return true;
  } catch {
    return false;
  }
}

app.get('/site-api/services/slug/:slug', (req, res) => {
  const s = read().collections.services.find((x) => x.slug === req.params.slug);
  if (!s || (s.published === false && !isAdmin(req))) return res.status(404).json({ error: 'Page not found' });
  res.json(s);
});

app.get('/site-api/collections/:name', (req, res) => {
  const list = collection(req, res);
  if (!list) return;
  const admin = isAdmin(req);
  res.json(list.filter((x) => admin || x.published !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
});

app.get('/site-api/collections/:name/:id', (req, res) => {
  const list = collection(req, res);
  if (!list) return;
  const item = list.find((x) => x.id === req.params.id);
  item ? res.json(item) : res.status(404).json({ error: 'Not found' });
});

function slugTaken(list, slug, exceptId) {
  return list.some((x) => x.slug === slug && x.id !== exceptId);
}

app.post('/site-api/collections/:name', auth, wrap(async (req, res) => {
  const list = collection(req, res);
  if (!list) return;
  const item = { ...req.body, id: uid(), order: list.length, createdAt: now(), updatedAt: now() };
  if (req.params.name === 'services') {
    if (!item.slug) return res.status(400).json({ error: 'Slug is required' });
    if (slugTaken(list, item.slug)) return res.status(400).json({ error: 'That slug is already used by another page' });
  }
  list.push(item);
  await save();
  res.status(201).json(item);
}));

app.put('/site-api/collections/:name/reorder', auth, wrap(async (req, res) => {
  const list = collection(req, res);
  if (!list) return;
  const ids = req.body.ids || [];
  ids.forEach((itemId, i) => {
    const item = list.find((x) => x.id === itemId);
    if (item) item.order = i;
  });
  await save();
  res.json({ ok: true });
}));

app.put('/site-api/collections/:name/:id', auth, wrap(async (req, res) => {
  const list = collection(req, res);
  if (!list) return;
  const idx = list.findIndex((x) => x.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Not found' });
  if (req.params.name === 'services' && req.body.slug && slugTaken(list, req.body.slug, req.params.id)) {
    return res.status(400).json({ error: 'That slug is already used by another page' });
  }
  list[idx] = { ...list[idx], ...req.body, id: list[idx].id, updatedAt: now() };
  await save();
  res.json(list[idx]);
}));

app.delete('/site-api/collections/:name/:id', auth, wrap(async (req, res) => {
  const list = collection(req, res);
  if (!list) return;
  const idx = list.findIndex((x) => x.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Not found' });
  list.splice(idx, 1);
  await save();
  res.json({ ok: true });
}));

// ---------------- Messages (contact form) ----------------
const clip = (v, n = 5000) => String(v ?? '').slice(0, n).trim();

app.post('/site-api/messages', wrap(async (req, res) => {
  const b = req.body || {};
  const msg = {
    id: uid(),
    name: clip([b.firstName, b.lastName].filter(Boolean).join(' ') || b.name, 200),
    email: clip(b.email, 200),
    phone: clip(b.phone, 50),
    subject: clip(b.subject, 300),
    message: clip(b.message),
    source: clip(b.source, 100),
    read: false,
    createdAt: now(),
  };
  if (!msg.name || !/^\S+@\S+\.\S+$/.test(msg.email)) {
    return res.status(400).json({ error: 'Please enter your name and a valid email address.' });
  }
  read().messages.unshift(msg);
  await save();
  res.status(201).json({ ok: true });
}));

app.get('/site-api/messages', auth, (req, res) => res.json(read().messages));

app.patch('/site-api/messages/:id', auth, wrap(async (req, res) => {
  const m = read().messages.find((x) => x.id === req.params.id);
  if (!m) return res.status(404).json({ error: 'Not found' });
  if (typeof req.body.read === 'boolean') m.read = req.body.read;
  await save();
  res.json(m);
}));

app.delete('/site-api/messages/:id', auth, wrap(async (req, res) => {
  const db = read();
  db.messages = db.messages.filter((x) => x.id !== req.params.id);
  await save();
  res.json({ ok: true });
}));

// ---------------- Newsletter ----------------
app.post('/site-api/subscribers', wrap(async (req, res) => {
  const email = clip(req.body?.email, 200).toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  const db = read();
  if (!db.subscribers.some((s) => s.email === email)) {
    db.subscribers.unshift({ id: uid(), email, createdAt: now() });
    await save();
  }
  res.status(201).json({ ok: true });
}));

app.get('/site-api/subscribers', auth, (req, res) => res.json(read().subscribers));

app.delete('/site-api/subscribers/:id', auth, wrap(async (req, res) => {
  const db = read();
  db.subscribers = db.subscribers.filter((x) => x.id !== req.params.id);
  await save();
  res.json({ ok: true });
}));

// ---------------- Media ----------------
const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|avif|ico)$/i;
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const base = path.basename(file.originalname, ext).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'file';
      cb(null, `${base}-${Date.now().toString(36)}${ext}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(IMAGE_EXT.test(file.originalname) ? null : new Error('Only image files are allowed'), IMAGE_EXT.test(file.originalname)),
});

function listDir(dir, urlPrefix) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  const walk = (d, rel) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(full, r);
      else if (IMAGE_EXT.test(e.name)) {
        const st = fs.statSync(full);
        out.push({ name: e.name, url: `${urlPrefix}/${r}`, size: st.size, modified: st.mtime });
      }
    }
  };
  walk(dir, '');
  return out;
}

app.get('/site-api/media', auth, (req, res) => {
  const uploads = listDir(UPLOAD_DIR, '/site-uploads').map((f) => ({ ...f, source: 'upload' }));
  const theme = listDir(path.join(SITE_PUBLIC, 'images'), '/images').map((f) => ({ ...f, source: 'theme' }));
  uploads.sort((a, b) => new Date(b.modified) - new Date(a.modified));
  res.json([...uploads, ...theme]);
});

app.post('/site-api/media', auth, upload.array('files', 20), wrap(async (req, res) => {
  const out = [];
  for (const f of req.files) {
    // Large photos are resized/compressed automatically so pages stay fast.
    const r = await optimizeImage(f.path).catch(() => null);
    out.push({ name: f.filename, url: `/site-uploads/${f.filename}`, size: r ? r.after : f.size, source: 'upload' });
  }
  res.status(201).json(out);
}));

app.delete('/site-api/media/:name', auth, (req, res) => {
  const name = path.basename(req.params.name);
  const file = path.join(UPLOAD_DIR, name);
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'Not found' });
  fs.unlinkSync(file);
  res.json({ ok: true });
});

// ---------------- Dashboard ----------------
app.get('/site-api/stats', auth, (req, res) => {
  const db = read();
  res.json({
    services: db.collections.services.length,
    testimonials: db.collections.testimonials.length,
    clients: db.collections.clients.length,
    industries: db.collections.industries.length,
    messages: db.messages.length,
    unread: db.messages.filter((m) => !m.read).length,
    subscribers: db.subscribers.length,
    media: listDir(UPLOAD_DIR, '/site-uploads').length,
    recentMessages: db.messages.slice(0, 5),
  });
});

app.use('/site-api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Website (server-rendered), admin panel, sitemap.xml and robots.txt
mountWebsite(app, { siteBundle });

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 400).json({ error: err.message || 'Something went wrong' });
});

read(); // fail fast if the database is missing
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
