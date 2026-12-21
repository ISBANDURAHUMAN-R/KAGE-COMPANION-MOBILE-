# Desktop to Mobile Database Migration Guide

KAGE Companion desktop stores its SQLite database on Windows at:
`%APPDATA%\kage-companion\kage.sqlite`

Do **not** directly overwrite the Android SQLite file with the Windows `.sqlite` binary.

## Schema Compatibility
Both platforms share the same core tables:
- `settings (key, value)`
- `characters (id, enabled, x, y, scale, opacity, mood, affection, energy, mischief, last_interaction)`
- `interactions (id, character_id, interaction_type, mood_before, mood_after, dialogue, timestamp)`
- `dialogue_history (id, character_id, dialogue_key, timestamp)`

Mobile adds:
- `schema_migrations (version INTEGER PRIMARY KEY, applied_at INTEGER)`
- Mobile-specific setting keys: `overlay_enabled`, `overlay_x`, `overlay_y`, `active_character`, `battery_optimization_prompted`.

## Safe Import Strategy
1. Export desktop settings & character rows to JSON.
2. Validate JSON keys and clamp numeric fields (`scale` in `0.6..1.8`, `affection`/`energy`/`mischief` in `0..100`).
3. Upsert inside a single SQLite transaction without deleting existing mobile history.
