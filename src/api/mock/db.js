import { createSeed } from './seed';

// The mock database lives in localStorage so demo data survives page refreshes.
const KEY = 'turboeats_mock_db_v2';
let db = null;

export function getDb() {
  if (!db) {
    try {
      db = JSON.parse(localStorage.getItem(KEY));
    } catch {
      db = null;
    }
    if (!db) {
      db = createSeed();
      saveDb();
    }
  }
  return db;
}

export function saveDb() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* storage full or unavailable - keep working in memory */
  }
}

export function resetDb() {
  db = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export const uid = (prefix = 'id') => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
