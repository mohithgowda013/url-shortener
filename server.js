const express = require('express');
const crypto = require('node:crypto');
const path = require('node:path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const RESERVED = ['api'];

// Accept only real web addresses (blocks javascript:, file:, etc.)
function isWebUrl(text) {
  try { return ['http:', 'https:'].includes(new URL(text).protocol); }
  catch { return false; }
}

// 6 random characters
const randomCode = () => crypto.randomBytes(8).toString('base64url').slice(0, 6);

function browserName(ua = '') {
  if (/Edg\//.test(ua)) return 'Edge';
  if (/Firefox\//.test(ua)) return 'Firefox';
  if (/Chrome\//.test(ua)) return 'Chrome';
  if (/Safari\//.test(ua)) return 'Safari';
  return 'Other';
}

// Create a short link
app.post('/api/links', (req, res) => {
  const url = String(req.body?.url || '').trim();
  const alias = String(req.body?.alias || '').trim();
  if (!isWebUrl(url)) return res.status(400).json({ error: 'Enter a full address starting with http:// or https://' });
  if (alias && (!/^[A-Za-z0-9_-]{3,30}$/.test(alias) || RESERVED.includes(alias.toLowerCase())))
    return res.status(400).json({ error: 'Alias must be 3–30 letters, numbers, - or _ (and not "api")' });

  const exists = db.prepare('SELECT 1 FROM links WHERE code = ?');
  if (alias && exists.get(alias)) return res.status(409).json({ error: 'That alias is already taken' });
  let code = alias || randomCode();
  while (!alias && exists.get(code)) code = randomCode();

  db.prepare('INSERT INTO links (code, url) VALUES (?, ?)').run(code, url);
  res.status(201).json({ code, url });
});

// Dashboard numbers. ?code=abc limits the stats to one link.
app.get('/api/stats', (req, res) => {
  const code = req.query.code ? String(req.query.code) : null;
  const where = 'WHERE (?1 IS NULL OR code = ?1)';
  const group = (column) => db.prepare(
    `SELECT ${column} AS name, COUNT(*) AS count FROM clicks ${where}
     GROUP BY name ORDER BY count DESC LIMIT 5`).all(code);

  const perDay = db.prepare(`SELECT date(time) AS day, COUNT(*) AS count FROM clicks ${where} GROUP BY day`).all(code);
  const days = [...Array(7)].map((_, i) => {
    const day = new Date(Date.now() - (6 - i) * 86400000).toISOString().slice(0, 10);
    return { name: day.slice(5), count: perDay.find((r) => r.day === day)?.count || 0 };
  });

  res.json({
    links: db.prepare(`SELECT l.code, l.url, l.created, COUNT(c.id) AS clicks, MAX(c.time) AS last
      FROM links l LEFT JOIN clicks c ON c.code = l.code GROUP BY l.code ORDER BY l.rowid DESC`).all(),
    total: db.prepare(`SELECT COUNT(*) AS n FROM clicks ${where}`).get(code).n,
    days,
    referrers: group('referrer'),
    browsers: group('browser'),
    devices: group('device'),
  });
});

app.delete('/api/links/:code', (req, res) => {
  const result = db.prepare('DELETE FROM links WHERE code = ?').run(req.params.code);
  res.status(result.changes ? 204 : 404).end();
});

// Visiting a short link: record the click, then redirect.
// Keep this route last so it doesn't swallow the routes above.
app.get('/:code', (req, res) => {
  const link = db.prepare('SELECT url FROM links WHERE code = ?').get(req.params.code);
  if (!link) return res.status(404).send('Short link not found');

  const ua = req.get('user-agent') || '';
  let referrer = 'Direct';
  try { referrer = new URL(req.get('referer')).hostname; } catch {}
  db.prepare('INSERT INTO clicks (code, referrer, browser, device) VALUES (?, ?, ?, ?)')
    .run(req.params.code, referrer, browserName(ua), /Mobi|Android/i.test(ua) ? 'Mobile' : 'Desktop');

  // 302 + no-store: the browser asks us every time, so every click is counted
  res.set('Cache-Control', 'no-store').redirect(302, link.url);
});

app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));
