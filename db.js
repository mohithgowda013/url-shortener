// Database setup. SQLite is built into Node, so there is nothing extra to install.
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

const db = new DatabaseSync(process.env.DB_FILE || path.join(__dirname, 'data.db'));
db.exec(`
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS links (
    code    TEXT PRIMARY KEY,
    url     TEXT NOT NULL,
    created TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS clicks (
    id       INTEGER PRIMARY KEY,
    code     TEXT NOT NULL REFERENCES links(code) ON DELETE CASCADE,
    time     TEXT NOT NULL DEFAULT (datetime('now')),
    referrer TEXT,
    browser  TEXT,
    device   TEXT
  );
`);
module.exports = db;
