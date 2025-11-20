import db from './database';
import fs from 'fs';
import path from 'path';

const migrationsDir = path.join(__dirname, 'migrations');

console.log('Running database migrations...');

// Read all migration files
const migrationFiles = fs.readdirSync(migrationsDir)
  .filter(file => file.endsWith('.sql'))
  .sort();

// Execute each migration
migrationFiles.forEach(file => {
  console.log(`Running migration: ${file}`);
  const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');

  // Split by semicolon and execute each statement
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  statements.forEach(statement => {
    db.exec(statement);
  });

  console.log(`✓ ${file} completed`);
});

console.log('All migrations completed successfully!');
db.close();
