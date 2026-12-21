export type CharacterId = 'kage' | 'kage-chan';

export type InteractionType = 'pet' | 'talk' | 'play' | 'question' | 'sleep' | 'dismiss';

export type DesktopMode = 'quiet' | 'focus' | 'normal' | 'active';

export type TimeContext = 'late_night' | 'morning' | 'afternoon' | 'evening';

export interface CharacterRecord {
  id: CharacterId;
  enabled: number; // 0 or 1 (matches SQLite schema)
  x: number;
  y: number;
  scale: number; // 0.6 to 1.8
  opacity: number; // 0.0 to 1.0
  mood: string;
  affection: number; // 0 to 100
  energy: number; // 0 to 100
  mischief: number; // 0 to 100
  last_interaction: number;
}

export interface InteractionLog {
  id?: number;
  character_id: CharacterId;
  interaction_type: InteractionType;
  mood_before: string;
  mood_after: string;
  dialogue: string;
  timestamp: number;
}

export interface DialogueEntry {
  key: string;
  text: string;
  mood: string;
  anim: string;
}

export interface CrossDialogueScene {
  initiator: CharacterId;
  recipient: CharacterId;
  first: { text: string; anim: string; mood: string };
  reply: { text: string; anim: string; mood: string };
  delay: number;
}

export interface InteractionResult {
  text: string;
  mood: string;
  anim: string;
  affection: number;
  energy: number;
}

export interface AutonomousDialogueResult {
  text: string;
  mood: string;
  anim: string;
}

export interface StorageAdapter {
  getSetting(key: string, defaultValue?: string | null): string | null;
  setSetting(key: string, value: string): void;
  getAllSettings(): Record<string, string>;
  getCharacter(id: CharacterId): CharacterRecord | null;
  getAllCharacters(): CharacterRecord[];
  updateCharacter(id: CharacterId, fields: Partial<CharacterRecord>): void;
  logInteraction(
    characterId: CharacterId,
    type: InteractionType,
    moodBefore: string,
    moodAfter: string,
    dialogue: string
  ): void;
  getInteractionCount(characterId?: CharacterId | null): number;
  getRecentInteractions(limit?: number): InteractionLog[];
  recordDialogue(characterId: CharacterId, dialogueKey: string): void;
  isDialogueOnCooldown(characterId: CharacterId, dialogueKey: string, cooldownMs?: number): boolean;
  clearHistory(): void;
}
