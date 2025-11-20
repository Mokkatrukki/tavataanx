import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// In production (Fly.io), use the mounted volume at /data
// In development, use local data directory
const dbDir = process.env.NODE_ENV === 'production'
  ? '/data'
  : path.join(__dirname, '../../data');
const dbPath = path.join(dbDir, 'tavataanx.db');

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Create database connection
const db = new Database(dbPath, {
  verbose: process.env.NODE_ENV === 'development' ? console.log : undefined,
});

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

export default db;
