import {
  CharacterId,
  CharacterRecord,
  InteractionLog,
  InteractionType,
  StorageAdapter,
} from '../types/companion';
import { DEFAULT_CHARACTERS, DEFAULT_SETTINGS } from './migrations';

interface DialogueHistoryRow {
  character_id: CharacterId;
  dialogue_key: string;
  timestamp: number;
}

/**
 * In-memory StorageAdapter implementing the exact same contract as SQLiteDatabaseManager.
 * Used for Jest unit tests and safe fallback when native SQLite is unavailable.
 */
export class MemoryStorageAdapter implements StorageAdapter {
  private settings: Map<string, string>;
  private characters: Map<CharacterId, CharacterRecord>;
  private interactions: InteractionLog[] = [];
  private dialogueHistory: DialogueHistoryRow[] = [];
  private nextInteractionId = 1;

  constructor() {
    this.settings = new Map(Object.entries(DEFAULT_SETTINGS));
    this.characters = new Map(
      DEFAULT_CHARACTERS.map((c) => [c.id, { ...c }])
    );
  }

  getSetting(key: string, defaultValue: string | null = null): string | null {
    return this.settings.has(key) ? (this.settings.get(key) as string) : defaultValue;
  }

  setSetting(key: string, value: string): void {
    this.settings.set(key, String(value));
  }

  getAllSettings(): Record<string, string> {
    const obj: Record<string, string> = {};
    this.settings.forEach((v, k) => {
      obj[k] = v;
    });
    return obj;
  }

  getCharacter(id: CharacterId): CharacterRecord | null {
    const char = this.characters.get(id);
    return char ? { ...char } : null;
  }

  getAllCharacters(): CharacterRecord[] {
    return Array.from(this.characters.values()).map((c) => ({ ...c }));
  }

  updateCharacter(id: CharacterId, fields: Partial<CharacterRecord>): void {
    const existing = this.characters.get(id);
    if (!existing) return;
    this.characters.set(id, { ...existing, ...fields });
  }

  logInteraction(
    characterId: CharacterId,
    type: InteractionType,
    moodBefore: string,
    moodAfter: string,
    dialogue: string
  ): void {
    this.interactions.push({
      id: this.nextInteractionId++,
      character_id: characterId,
      interaction_type: type,
      mood_before: moodBefore,
      mood_after: moodAfter,
      dialogue,
      timestamp: Date.now(),
    });
  }

  getInteractionCount(characterId: CharacterId | null = null): number {
    if (!characterId) return this.interactions.length;
    return this.interactions.filter((i) => i.character_id === characterId).length;
  }

  getRecentInteractions(limit = 10): InteractionLog[] {
    return [...this.interactions]
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }

  recordDialogue(characterId: CharacterId, dialogueKey: string): void {
    this.dialogueHistory.push({
      character_id: characterId,
      dialogue_key: dialogueKey,
      timestamp: Date.now(),
    });
  }

  isDialogueOnCooldown(characterId: CharacterId, dialogueKey: string, cooldownMs = 120000): boolean {
    const matches = this.dialogueHistory
      .filter((r) => r.character_id === characterId && r.dialogue_key === dialogueKey)
      .sort((a, b) => b.timestamp - a.timestamp);
    if (matches.length === 0) return false;
    return Date.now() - matches[0].timestamp < cooldownMs;
  }

  clearHistory(): void {
    this.interactions = [];
    this.dialogueHistory = [];
  }
}
