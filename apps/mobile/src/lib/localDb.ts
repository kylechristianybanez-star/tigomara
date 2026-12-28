import * as SQLite from 'expo-sqlite';
import type { LanguageCode, SyncQueueItem } from '@tigomara/shared';
import { isValidLanguageCode } from '@tigomara/shared';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getLocalDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      try {
        const db = await SQLite.openDatabaseAsync('tigomara_local.db');
        await db.execAsync(`
          PRAGMA journal_mode = WAL;
          CREATE TABLE IF NOT EXISTS app_prefs (
            key TEXT PRIMARY KEY NOT NULL,
            value TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS entity_cache (
            cache_key TEXT PRIMARY KEY NOT NULL,
            payload_json TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS sync_queue (
            id TEXT PRIMARY KEY NOT NULL,
            operation TEXT NOT NULL,
            table_name TEXT NOT NULL,
            payload_json TEXT NOT NULL,
            idempotency_key TEXT NOT NULL UNIQUE,
            attempts INTEGER NOT NULL DEFAULT 0,
            last_error TEXT,
            status TEXT NOT NULL DEFAULT 'pending',
            created_at TEXT NOT NULL
          );
        `);
        return db;
      } catch (err) {
        dbPromise = null;
        throw err;
      }
    })();
  }
  return dbPromise;
}

export async function getSavedLanguage(): Promise<LanguageCode> {
  const db = await getLocalDb();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM app_prefs WHERE key = ?', ['language']);
  return isValidLanguageCode(row?.value) ? row.value : 'en';
}

export async function saveLanguagePref(lang: LanguageCode): Promise<void> {
  const db = await getLocalDb();
  await db.runAsync('INSERT OR REPLACE INTO app_prefs (key, value) VALUES (?, ?)', ['language', lang]);
}

export async function getOnboardingDone(): Promise<boolean> {
  const db = await getLocalDb();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM app_prefs WHERE key = ?', ['onboarding_done']);
  return row?.value === 'true';
}

export async function setOnboardingDone(): Promise<void> {
  const db = await getLocalDb();
  await db.runAsync('INSERT OR REPLACE INTO app_prefs (key, value) VALUES (?, ?)', ['onboarding_done', 'true']);
}

export async function saveCache<T>(key: string, data: T): Promise<void> {
  const db = await getLocalDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO entity_cache (cache_key, payload_json, updated_at) VALUES (?, ?, ?)',
    [key, JSON.stringify(data), new Date().toISOString()]
  );
}

export async function loadCache<T>(key: string): Promise<T | null> {
  const db = await getLocalDb();
  const row = await db.getFirstAsync<{ payload_json: string }>(
    'SELECT payload_json FROM entity_cache WHERE cache_key = ?',
    [key]
  );
  if (!row) return null;
  try {
    return JSON.parse(row.payload_json) as T;
  } catch {
    return null;
  }
}

export async function enqueueSync(item: {
  operation: SyncQueueItem['operation'];
  table_name: string;
  payload: Record<string, unknown>;
  idempotency_key: string;
}): Promise<void> {
  const db = await getLocalDb();
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  await db.runAsync(
    `INSERT OR IGNORE INTO sync_queue (id, operation, table_name, payload_json, idempotency_key, attempts, last_error, status, created_at)
     VALUES (?, ?, ?, ?, ?, 0, NULL, 'pending', ?)`,
    [id, item.operation, item.table_name, JSON.stringify(item.payload), item.idempotency_key, new Date().toISOString()]
  );
}

export async function listSyncQueue(): Promise<SyncQueueItem[]> {
  const db = await getLocalDb();
  return db.getAllAsync<SyncQueueItem>('SELECT * FROM sync_queue ORDER BY created_at ASC');
}

export async function deleteSyncItem(id: string): Promise<void> {
  const db = await getLocalDb();
  await db.runAsync('DELETE FROM sync_queue WHERE id = ?', [id]);
}

export async function markSyncAttemptError(id: string, attempts: number, errMsg: string, conflict = false): Promise<void> {
  const db = await getLocalDb();
  await db.runAsync(
    'UPDATE sync_queue SET attempts = ?, last_error = ?, status = ? WHERE id = ?',
    [attempts, errMsg.slice(0, 240), conflict ? 'conflict' : 'failed', id]
  );
}
