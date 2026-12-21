# KAGE Companion Mobile — Audit Report & Architecture

## Phase 1: Desktop Repository Audit

**Reference Repository (Read-Only, Unmodified):** `D:\WORKSPACE\ANTIGRAVITY\KAGE COMPANION`

### Findings
- **Runtime:** Electron 33.2.1, CommonJS JavaScript, `sql.js` (SQLite WASM), Web Audio API synthesizer.
- **Database Schema (`kage.sqlite`):**
  1. `settings (key TEXT PRIMARY KEY, value TEXT)` — 13 default keys (`desktop_mode`, `cross_interactions`, `autonomous_dialogue`, `sound_enabled`, `sound_volume`, `voice_pitch`, `theme_glow`, `glow_intensity`, `bubble_style`, `auto_launch`, `start_minimized`, `interaction_interval`, `first_launch_done`).
  2. `characters (id TEXT PRIMARY KEY, enabled, x, y, scale, opacity, mood, affection, energy, mischief, last_interaction)` — defaults for `kage` and `kage-chan`.
  3. `interactions (id INTEGER PRIMARY KEY AUTOINCREMENT, character_id, interaction_type, mood_before, mood_after, dialogue, timestamp)`.
  4. `dialogue_history (id INTEGER PRIMARY KEY AUTOINCREMENT, character_id, dialogue_key, timestamp)`.
- **Character Engine Modules (Portable Business Logic):**
  - `src/main/engine/dialogueDatabase.js` — Complete `KAGE_DIALOGUES`, `KAGE_CHAN_DIALOGUES`, and `CROSS_DIALOGUES` with cooldown keys, moods, and animations.
  - `src/main/engine/personalityEngine.js` — Time-of-day context (`morning`, `afternoon`, `evening`, `late_night`), interaction handlers (`pet`, `play`, `talk`, `sleep`, `dismiss`, `question`), cooldown filtering (90s interaction, 180s autonomous), affection/energy/mischief updates, and natural mood decay.
  - `src/main/engine/relationshipEngine.js` — Cross-character interaction gating (`desktop_mode`, both characters enabled, cooldown 90s/180s) and scene selection.
  - `src/main/engine/autonomousEngine.js` — Periodic silent micro-motion ticks respecting `interaction_interval` and `desktop_mode`.
- **Character Assets:**
  - `kage`: 28 state sprites + 4 base sprites (`state-*.png`, `kage-*.png`).
  - `kage-chan`: 20 state sprites + 5 action sprites + 6 expression sprites + main sprite.
- **Audio:**
  - `src/renderer/shared/audio/audioEngine.js` — Zero-file Web Audio API synthesizer for `chirp`/`talk`, `pet`, `play`/`excited`, `question`/`curious`, `sleep`/`sleepy`, `angry`, `click`, `notify`.
- **Design Tokens (`theme.css`):**
  - Deep Black `#070709`, Charcoal `#0f0f14`, Card Hover `#171720`, Input `#14141a`
  - Blood Red `#ff1a2b`, Crimson `#d1001f`, Deep Red `#6e000e`, Subtle Red `rgba(255, 26, 43, 0.12)`
  - White Primary `#f5f5fa`, Secondary `#a2a2b3`, Muted `#5e5e6e`
  - Border Subtle `#242430`

### Reuse vs Android Adapter Matrix

| Desktop Module | Strategy | Mobile Target |
|---|---|---|
| `dialogueDatabase.js` | Direct port (100% verbatim lines & keys) | `src/engine/dialogueDatabase.ts` |
| `personalityEngine.js` | Direct port with injectable `StorageAdapter` | `src/engine/personalityEngine.ts` |
| `relationshipEngine.js` | Direct port with injectable `StorageAdapter` | `src/engine/relationshipEngine.ts` |
| `autonomousEngine.js` | Direct port with callback listener adapter | `src/engine/autonomousEngine.ts` |
| `db.js` (`sql.js`) | Android SQLite adapter + migrations | `src/database/db.ts` + `src/database/types.ts` |
| `audioEngine.js` (Web Audio) | Android audio adapter (mute/volume/pitch/lifecycle) | `src/audio/audioEngine.ts` |
| Electron `BrowserWindow` overlay | Native Kotlin `WindowManager` + Foreground Service | `android/.../FloatingCompanionModule.kt` & `FloatingCompanionService.kt` |
| Character PNG sprites | Copied into mobile assets (desktop untouched) | `assets/characters/{kage,kage-chan}/` |

---

## Phase 2: Mobile Project Architecture

```
KAGE COMPANION (MOBILE)/
├── App.tsx
├── app.json
├── package.json
├── tsconfig.json
├── babel.config.js
├── jest.config.js
├── assets/
│   ├── icons/
│   └── characters/
│       ├── kage/
│       └── kage-chan/
├── src/
│   ├── theme/
│   │   └── tokens.ts
│   ├── types/
│   │   └── companion.ts
│   ├── database/
│   │   ├── types.ts
│   │   ├── migrations.ts
│   │   ├── db.ts
│   │   └── memoryAdapter.ts
│   ├── engine/
│   │   ├── dialogueDatabase.ts
│   │   ├── personalityEngine.ts
│   │   ├── relationshipEngine.ts
│   │   ├── autonomousEngine.ts
│   │   └── characterStates.ts
│   ├── audio/
│   │   └── audioEngine.ts
│   ├── native/
│   │   └── floatingCompanion.ts
│   ├── store/
│   │   └── useCompanionStore.ts
│   ├── components/
│   │   ├── CharacterSprite.tsx
│   │   ├── RadialActionMenu.tsx
│   │   ├── DialogueBubble.tsx
│   │   └── StatusPill.tsx
│   ├── navigation/
│   │   └── AppNavigator.tsx
│   └── screens/
│       ├── WelcomeScreen.tsx
│       ├── HomeScreen.tsx
│       ├── CompanionScreen.tsx
│       ├── InteractionScreen.tsx
│       └── SettingsScreen.tsx
├── android-native/
│   ├── FloatingCompanionModule.kt
│   ├── FloatingCompanionPackage.kt
│   ├── FloatingCompanionService.kt
│   └── AndroidManifest.overlay.xml
├── __tests__/
│   ├── personalityEngine.test.ts
│   ├── relationshipEngine.test.ts
│   ├── database.test.ts
│   ├── characterStates.test.ts
│   └── floatingCompanion.test.ts
└── docs/
    ├── ARCHITECTURE.md
    └── DESKTOP_MIGRATION.md
```

### Offline & Privacy Guarantees
- Zero telemetry, zero analytics, zero cloud APIs, zero mandatory internet permissions.
- All character state, settings, interaction logs, and dialogue cooldowns persist locally in SQLite.
- Floating overlay is strictly optional via Android `SYSTEM_ALERT_WINDOW` permission.

### Unique Android Application ID
`com.isbandu.kagecompanion.mobile`
