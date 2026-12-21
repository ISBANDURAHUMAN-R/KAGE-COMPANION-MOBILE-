import { MemoryStorageAdapter } from '../src/database/memoryAdapter';
import { RelationshipEngine } from '../src/engine/relationshipEngine';

describe('RelationshipEngine', () => {
  let storage: MemoryStorageAdapter;
  let engine: RelationshipEngine;

  beforeEach(() => {
    storage = new MemoryStorageAdapter();
    engine = new RelationshipEngine(storage);
  });

  test('allows cross interaction when both characters enabled in normal mode', () => {
    storage.setSetting('desktop_mode', 'normal');
    const scene = engine.getNextCrossInteraction(1_000_000);
    expect(scene).not.toBeNull();
    expect(['kage', 'kage-chan']).toContain(scene!.initiator);
  });

  test('blocks cross interaction in quiet or focus mode', () => {
    storage.setSetting('desktop_mode', 'quiet');
    expect(engine.canPerformCrossInteraction(1_000_000)).toBe(false);

    storage.setSetting('desktop_mode', 'focus');
    expect(engine.canPerformCrossInteraction(1_000_000)).toBe(false);
  });

  test('blocks cross interaction when one character is disabled', () => {
    storage.updateCharacter('kage', { enabled: 0 });
    expect(engine.canPerformCrossInteraction(1_000_000)).toBe(false);
  });

  test('enforces cooldown between cross interactions', () => {
    storage.setSetting('desktop_mode', 'normal');
    expect(engine.getNextCrossInteraction(1_000_000)).not.toBeNull();
    expect(engine.getNextCrossInteraction(1_050_000)).toBeNull();
    expect(engine.getNextCrossInteraction(1_200_000)).not.toBeNull();
  });
});
