import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { config } from './config';
import * as schema from './schema';

export function openDb(file = path.join(config.dataDir, 'app.db')) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  // Only a couple of tables so far; real migrations (`npm run db:generate`) arrive with M1.
  sqlite.exec(`CREATE TABLE IF NOT EXISTS rags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    config TEXT NOT NULL,
    embedding_model TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at INTEGER NOT NULL
  )`);
  sqlite.exec(`CREATE TABLE IF NOT EXISTS files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rag_id INTEGER NOT NULL,
    path TEXT NOT NULL,
    hash TEXT NOT NULL,
    mtime_ms INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'ok',
    fail_reason TEXT,
    chunk_count INTEGER NOT NULL DEFAULT 0,
    UNIQUE (rag_id, path)
  )`);
  return drizzle(sqlite, { schema });
}
