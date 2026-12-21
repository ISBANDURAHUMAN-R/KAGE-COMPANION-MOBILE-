import { CharacterId, StorageAdapter } from '../types/companion';
import { PersonalityEngine } from './personalityEngine';

export interface MicroMotionEvent {
  characterId: CharacterId;
  anim: string;
  duration: number;
}

export type MicroMotionListener = (event: MicroMotionEvent) => void;

/**
 * Ported directly from desktop src/main/engine/autonomousEngine.js
 * Replaces Electron windowManager.sendToCompanion with a listener callback.
 */
export class AutonomousEngine {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private storage: StorageAdapter;
  private personalityEngine: PersonalityEngine;
  private listener: MicroMotionListener | null = null;

  constructor(storage: StorageAdapter, personalityEngine: PersonalityEngine) {
    this.storage = storage;
    this.personalityEngine = personalityEngine;
  }

  start(listener: MicroMotionListener): void {
    this.listener = listener;
    this.personalityEngine.init();
    this.restartTimer();
  }

  restartTimer(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    const intervalSec = parseInt(this.storage.getSetting('interaction_interval', '45') || '45', 10) || 45;
    this.intervalId = setInterval(() => {
      this.tick();
    }, intervalSec * 1000);
  }

  tick(): MicroMotionEvent | null {
    if (!this.listener) return null;

    const mode = this.storage.getSetting('desktop_mode', 'quiet');
    if (mode === 'quiet') return null;

    const targets: CharacterId[] = (['kage', 'kage-chan'] as CharacterId[]).filter((id) => {
      const char = this.storage.getCharacter(id);
      return char && Boolean(char.enabled);
    });

    if (targets.length === 0) return null;

    const charId = targets[Math.floor(Math.random() * targets.length)];
    return this.triggerSilentMicroMotion(charId);
  }

  triggerSilentMicroMotion(characterId: CharacterId): MicroMotionEvent {
    const silentAnims = ['idle', 'sitting', 'sleepy', 'curious'];
    const chosenAnim = silentAnims[Math.floor(Math.random() * silentAnims.length)];
    const event: MicroMotionEvent = {
      characterId,
      anim: chosenAnim,
      duration: 3500,
    };

    if (this.listener) {
      this.listener(event);
    }

    return event;
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.personalityEngine.destroy();
  }
}
