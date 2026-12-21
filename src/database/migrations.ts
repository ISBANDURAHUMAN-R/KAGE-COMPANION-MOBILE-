import { CharacterRecord } from '../types/companion';

export const DEFAULT_SETTINGS: Record<string, string> = {
  desktop_mode: 'normal', // quiet, focus, normal, active
  cross_interactions: 'false',
  autonomous_dialogue: 'false',
  sound_enabled: 'true',
  sound_volume: '0.7',
  voice_pitch: '1.0',
  theme_glow: 'true',
  glow_intensity: '0.8',
  bubble_style: 'clean',
  auto_launch: 'true',
  start_minimized: 'false',
  interaction_interval: '45',
  first_launch_done: 'false',
  // Mobile-specific keys
  active_character: 'kage-chan',
  overlay_enabled: 'false',
  overlay_x: '40',
  overlay_y: '220',
  battery_optimization_prompted: 'false',
};

export const DEFAULT_CHARACTERS: CharacterRecord[] = [
  {
    id: 'kage',
    enabled: 1,
    x: -1,
    y: -1,
    scale: 1.0,
    opacity: 1.0,
    mood: 'idle',
    affection: 50,
    energy: 100,
    mischief: 80,
    last_interaction: 0,
  },
  {
    id: 'kage-chan',
    enabled: 1,
    x: -1,
    y: -1,
    scale: 1.0,
    opacity: 1.0,
    mood: 'idle',
    affection: 65,
    energy: 90,
    mischief: 40,
    last_interaction: 0,
  },
];

export interface Migration {
  version: number;
  name: string;
  sql: string;
}

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'initial_kage_schema',
    sql: `
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      );

      CREATE TABLE IF NOT EXISTS characters (
        id TEXT PRIMARY KEY,
        enabled INTEGER DEFAULT 1,
        x INTEGER DEFAULT -1,
        y INTEGER DEFAULT -1,
        scale REAL DEFAULT 1.0,
        opacity REAL DEFAULT 1.0,
        mood TEXT DEFAULT 'idle',
        affection INTEGER DEFAULT 50,
        energy INTEGER DEFAULT 100,
        mischief INTEGER DEFAULT 50,
        last_interaction INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS interactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        character_id TEXT,
        interaction_type TEXT,
        mood_before TEXT,
        mood_after TEXT,
        dialogue TEXT,
        timestamp INTEGER
      );

      CREATE TABLE IF NOT EXISTS dialogue_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        character_id TEXT,
        dialogue_key TEXT,
        timestamp INTEGER
      );
    `,
  },
  {
    version: 2,
    name: 'add_interaction_indexes',
    sql: `
      CREATE INDEX IF NOT EXISTS idx_interactions_char_ts
        ON interactions(character_id, timestamp DESC);
      CREATE INDEX IF NOT EXISTS idx_dialogue_history_char_key
        ON dialogue_history(character_id, dialogue_key, timestamp DESC);
    `,
  },
];
