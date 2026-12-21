import {
  AutonomousDialogueResult,
  CharacterId,
  DialogueEntry,
  InteractionResult,
  InteractionType,
  StorageAdapter,
  TimeContext,
} from '../types/companion';
import { CharacterDialogueSet, KAGE_CHAN_DIALOGUES, KAGE_DIALOGUES } from './dialogueDatabase';

/**
 * Ported directly from desktop src/main/engine/personalityEngine.js
 * Uses an injectable StorageAdapter so it runs identically on Android SQLite and in Jest tests.
 */
export class PersonalityEngine {
  private decayTimer: ReturnType<typeof setInterval> | null = null;
  private storage: StorageAdapter;

  constructor(storage: StorageAdapter) {
    this.storage = storage;
  }

  init(): void {
    if (this.decayTimer) clearInterval(this.decayTimer);
    this.decayTimer = setInterval(() => {
      this.naturalMoodDecay();
    }, 60000);
  }

  getTimeContext(hour: number = new Date().getHours()): TimeContext {
    if (hour >= 23 || hour < 5) return 'late_night';
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 18) return 'afternoon';
    return 'evening';
  }

  getDialoguesForCharacter(characterId: CharacterId): CharacterDialogueSet {
    return characterId === 'kage' ? KAGE_DIALOGUES : KAGE_CHAN_DIALOGUES;
  }

  handleInteraction(characterId: CharacterId, interactionType: InteractionType): InteractionResult | null {
    const char = this.storage.getCharacter(characterId);
    if (!char) return null;

    const dialogues = this.getDialoguesForCharacter(characterId);
    const interactionSet = dialogues.interactions[interactionType] || dialogues.interactions.talk;

    const cooldownMs = 90000;
    const available = interactionSet.filter(
      (d) => !this.storage.isDialogueOnCooldown(characterId, d.key, cooldownMs)
    );
    const chosen =
      available.length > 0
        ? available[Math.floor(Math.random() * available.length)]
        : interactionSet[Math.floor(Math.random() * interactionSet.length)];

    this.storage.recordDialogue(characterId, chosen.key);

    const oldMood = char.mood;
    let newMood = chosen.mood || 'idle';
    let newAffection = char.affection;
    let newEnergy = char.energy;
    let newMischief = char.mischief;

    switch (interactionType) {
      case 'pet':
        newAffection = Math.min(100, newAffection + 5);
        newMood = 'happy';
        break;
      case 'play':
        newEnergy = Math.max(0, newEnergy - 8);
        newAffection = Math.min(100, newAffection + 3);
        newMischief = characterId === 'kage' ? Math.min(100, newMischief + 5) : newMischief;
        newMood = 'excited';
        break;
      case 'talk':
        newAffection = Math.min(100, newAffection + 2);
        newMood = chosen.mood || 'talking';
        break;
      case 'sleep':
        newMood = 'sleeping';
        newEnergy = Math.min(100, newEnergy + 20);
        break;
      case 'dismiss':
        newMood = 'idle';
        break;
      case 'question':
        newMood = 'curious';
        break;
    }

    this.storage.updateCharacter(characterId, {
      mood: newMood,
      affection: newAffection,
      energy: newEnergy,
      mischief: newMischief,
      last_interaction: Date.now(),
    });

    this.storage.logInteraction(characterId, interactionType, oldMood, newMood, chosen.text);

    return {
      text: chosen.text,
      mood: newMood,
      anim: chosen.anim || newMood,
      affection: newAffection,
      energy: newEnergy,
    };
  }

  getAutonomousDialogue(characterId: CharacterId): AutonomousDialogueResult | null {
    const char = this.storage.getCharacter(characterId);
    if (!char || !char.enabled) return null;

    const desktopMode = this.storage.getSetting('desktop_mode', 'normal');
    if (desktopMode === 'quiet') return null;

    if (desktopMode === 'focus' && Math.random() > 0.3) {
      return null;
    }

    const dialogues = this.getDialoguesForCharacter(characterId);
    const timeCtx = this.getTimeContext();

    const pool: DialogueEntry[] = [...dialogues.idle];
    if (timeCtx === 'late_night' && dialogues.late_night) {
      pool.push(...dialogues.late_night);
    } else if (timeCtx === 'morning' && dialogues.morning) {
      pool.push(...dialogues.morning);
    }

    const moodPool = dialogues[char.mood];
    if (Array.isArray(moodPool)) {
      pool.push(...moodPool);
    }

    const cooldownMs = 180000;
    const available = pool.filter(
      (d) => !this.storage.isDialogueOnCooldown(characterId, d.key, cooldownMs)
    );
    if (available.length === 0) return null;

    const chosen = available[Math.floor(Math.random() * available.length)];
    this.storage.recordDialogue(characterId, chosen.key);

    this.storage.updateCharacter(characterId, {
      mood: chosen.mood,
      last_interaction: Date.now(),
    });

    return {
      text: chosen.text,
      mood: chosen.mood,
      anim: chosen.anim || chosen.mood,
    };
  }

  naturalMoodDecay(): void {
    const characters = this.storage.getAllCharacters();
    for (const char of characters) {
      let energy = char.energy;
      let mood = char.mood;

      if (mood === 'sleeping') {
        energy = Math.min(100, energy + 5);
        if (energy >= 95) {
          mood = 'idle';
        }
      } else {
        energy = Math.max(0, energy - 1);
        if (energy < 15 && mood !== 'sleepy' && mood !== 'sleeping') {
          mood = 'sleepy';
        }
      }

      this.storage.updateCharacter(char.id, { energy, mood });
    }
  }

  destroy(): void {
    if (this.decayTimer) {
      clearInterval(this.decayTimer);
      this.decayTimer = null;
    }
  }
}
