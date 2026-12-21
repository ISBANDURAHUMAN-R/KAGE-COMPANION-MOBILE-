import { CrossDialogueScene, StorageAdapter } from '../types/companion';
import { CROSS_DIALOGUES } from './dialogueDatabase';

/**
 * Ported directly from desktop src/main/engine/relationshipEngine.js
 */
export class RelationshipEngine {
  private lastCrossInteraction = 0;
  private storage: StorageAdapter;

  constructor(storage: StorageAdapter) {
    this.storage = storage;
  }

  canPerformCrossInteraction(now: number = Date.now()): boolean {
    const kage = this.storage.getCharacter('kage');
    const kageChan = this.storage.getCharacter('kage-chan');

    if (!kage || !kage.enabled || !kageChan || !kageChan.enabled) {
      return false;
    }

    const desktopMode = this.storage.getSetting('desktop_mode', 'normal');
    if (desktopMode === 'quiet' || desktopMode === 'focus') {
      return false;
    }

    const minCooldown = desktopMode === 'active' ? 90000 : 180000;
    if (now - this.lastCrossInteraction < minCooldown) {
      return false;
    }

    return true;
  }

  getNextCrossInteraction(now: number = Date.now()): CrossDialogueScene | null {
    if (!this.canPerformCrossInteraction(now)) {
      return null;
    }

    this.lastCrossInteraction = now;
    const index = Math.floor(Math.random() * CROSS_DIALOGUES.length);
    const scene = CROSS_DIALOGUES[index];

    return {
      initiator: scene.initiator,
      recipient: scene.recipient,
      first: scene.first,
      reply: scene.reply,
      delay: scene.delay || 2500,
    };
  }

  resetCooldown(): void {
    this.lastCrossInteraction = 0;
  }
}
