import * as SQLite from 'expo-sqlite';
import {
  CharacterId,
  CharacterRecord,
  InteractionLog,
  InteractionType,
  StorageAdapter,
} from '../types/companion';
import { DEFAULT_CHARACTERS, DEFAULT_SETTINGS, MIGRATIONS } from './migrations';

/**
 * Android SQLite adapter using expo-sqlite.
 * Preserves exact desktop schema (kage.sqlite) with versioned migrations.
 */
export class SQLiteDatabaseManager implements StorageAdapter {
  private db: SQLite.SQLiteDatabase | null = null;
  private initialized = false;

  init(databaseName = 'kage.sqlite'): void {
    if (this.initialized) return;

    const database = SQLite.openDatabaseSync(databaseName);
    this.db = database;

    this.runMigrations();
    this.seedDefaults();
    this.initialized = true;
  }

  private runMigrations(): void {
    if (!this.db) return;

    this.db.execSync(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at INTEGER NOT NULL
      );
    `);

    const appliedRows = this.db.getAllSync<{ version: number }>(
      'SELECT version FROM schema_migrations'
    );
    const applied = new Set(appliedRows.map((r) => r.version));

    for (const migration of MIGRATIONS) {
      if (!applied.has(migration.version)) {
        this.db.execSync(migration.sql);
        this.db.runSync(
          'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)',
          [migration.version, migration.name, Date.now()]
        );
      }
    }
  }

  private seedDefaults(): void {
    if (!this.db) return;

    for (const [key, val] of Object.entries(DEFAULT_SETTINGS)) {
      const existing = this.db.getFirstSync<{ value: string }>(
        'SELECT value FROM settings WHERE key = ?',
        [key]
      );
      if (!existing) {
        this.db.runSync('INSERT INTO settings (key, value) VALUES (?, ?)', [key, val]);
      }
    }

    for (const char of DEFAULT_CHARACTERS) {
      const existing = this.db.getFirstSync<{ id: string }>(
        'SELECT id FROM characters WHERE id = ?',
        [char.id]
      );
      if (!existing) {
        this.db.runSync(
          `INSERT INTO characters (id, enabled, x, y, scale, opacity, mood, affection, energy, mischief, last_interaction)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            char.id,
            char.enabled,
            char.x,
            char.y,
            char.scale,
            char.opacity,
            char.mood,
            char.affection,
            char.energy,
            char.mischief,
            char.last_interaction,
          ]
        );
      }
    }
  }

  getSetting(key: string, defaultValue: string | null = null): string | null {
    if (!this.db) return defaultValue;
    const row = this.db.getFirstSync<{ value: string }>(
      'SELECT value FROM settings WHERE key = ?',
      [key]
    );
    return row ? row.value : defaultValue;
  }

  setSetting(key: string, value: string): void {
    if (!this.db) return;
    this.db.runSync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [
      key,
      String(value),
    ]);
  }

  getAllSettings(): Record<string, string> {
    if (!this.db) return {};
    const rows = this.db.getAllSync<{ key: string; value: string }>(
      'SELECT key, value FROM settings'
    );
    const out: Record<string, string> = {};
    for (const row of rows) {
      out[row.key] = row.value;
    }
    return out;
  }

  getCharacter(id: CharacterId): CharacterRecord | null {
    if (!this.db) return null;
    const row = this.db.getFirstSync<CharacterRecord>(
      'SELECT * FROM characters WHERE id = ?',
      [id]
    );
    return row ?? null;
  }

  getAllCharacters(): CharacterRecord[] {
    if (!this.db) return [];
    return this.db.getAllSync<CharacterRecord>('SELECT * FROM characters');
  }

  updateCharacter(id: CharacterId, fields: Partial<CharacterRecord>): void {
    if (!this.db) return;
    const keys = Object.keys(fields) as Array<keyof CharacterRecord>;
    if (keys.length === 0) return;

    const setClause = keys.map((k) => `${k} = ?`).join(', ');
    const values = keys.map((k) => fields[k] as string | number);
    values.push(id);

    this.db.runSync(`UPDATE characters SET ${setClause} WHERE id = ?`, values);
  }

  logInteraction(
    characterId: CharacterId,
    type: InteractionType,
    moodBefore: string,
    moodAfter: string,
    dialogue: string
  ): void {
    if (!this.db) return;
    this.db.runSync(
      `INSERT INTO interactions (character_id, interaction_type, mood_before, mood_after, dialogue, timestamp)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [characterId, type, moodBefore, moodAfter, dialogue, Date.now()]
    );
  }

  getInteractionCount(characterId: CharacterId | null = null): number {
    if (!this.db) return 0;
    const row = characterId
      ? this.db.getFirstSync<{ cnt: number }>(
          'SELECT COUNT(*) as cnt FROM interactions WHERE character_id = ?',
          [characterId]
        )
      : this.db.getFirstSync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM interactions');
    return row ? row.cnt : 0;
  }

  getRecentInteractions(limit = 10): InteractionLog[] {
    if (!this.db) return [];
    return this.db.getAllSync<InteractionLog>(
      'SELECT * FROM interactions ORDER BY timestamp DESC LIMIT ?',
      [limit]
    );
  }

  recordDialogue(characterId: CharacterId, dialogueKey: string): void {
    if (!this.db) return;
    this.db.runSync(
      'INSERT INTO dialogue_history (character_id, dialogue_key, timestamp) VALUES (?, ?, ?)',
      [characterId, dialogueKey, Date.now()]
    );
  }

  isDialogueOnCooldown(characterId: CharacterId, dialogueKey: string, cooldownMs = 120000): boolean {
    if (!this.db) return false;
    const row = this.db.getFirstSync<{ timestamp: number }>(
      'SELECT timestamp FROM dialogue_history WHERE character_id = ? AND dialogue_key = ? ORDER BY timestamp DESC LIMIT 1',
      [characterId, dialogueKey]
    );
    if (!row) return false;
    return Date.now() - row.timestamp < cooldownMs;
  }

  clearHistory(): void {
    if (!this.db) return;
    this.db.runSync('DELETE FROM interactions');
    this.db.runSync('DELETE FROM dialogue_history');
  }

  close(): void {
    if (this.db) {
      this.db.closeSync();
      this.db = null;
    }
    this.initialized = false;
  }
}

export const sqliteDb = new SQLiteDatabaseManager();
