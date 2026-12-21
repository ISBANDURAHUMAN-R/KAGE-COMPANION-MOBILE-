import { MemoryStorageAdapter } from '../src/database/memoryAdapter';
import { PersonalityEngine } from '../src/engine/personalityEngine';

describe('PersonalityEngine', () => {
  let storage: MemoryStorageAdapter;
  let engine: PersonalityEngine;

  beforeEach(() => {
    storage = new MemoryStorageAdapter();
    engine = new PersonalityEngine(storage);
  });

  afterEach(() => {
    engine.destroy();
  });

  test('computes time context accurately', () => {
    expect(engine.getTimeContext(2)).toBe('late_night');
    expect(engine.getTimeContext(8)).toBe('morning');
    expect(engine.getTimeContext(14)).toBe('afternoon');
    expect(engine.getTimeContext(20)).toBe('evening');
  });

  test('pet interaction increases affection and sets happy mood', () => {
    const before = storage.getCharacter('kage-chan')!;
    const result = engine.handleInteraction('kage-chan', 'pet');
    const after = storage.getCharacter('kage-chan')!;

    expect(result).not.toBeNull();
    expect(after.affection).toBe(Math.min(100, before.affection + 5));
    expect(after.mood).toBe('happy');
    expect(storage.getInteractionCount('kage-chan')).toBe(1);
  });

  test('play interaction reduces energy, increases affection, and boosts kage mischief', () => {
    const before = storage.getCharacter('kage')!;
    engine.handleInteraction('kage', 'play');
    const after = storage.getCharacter('kage')!;

    expect(after.energy).toBe(before.energy - 8);
    expect(after.affection).toBe(before.affection + 3);
    expect(after.mischief).toBe(before.mischief + 5);
    expect(after.mood).toBe('excited');
  });

  test('sleep interaction restores energy and sets sleeping mood', () => {
    storage.updateCharacter('kage-chan', { energy: 40 });
    engine.handleInteraction('kage-chan', 'sleep');
    const after = storage.getCharacter('kage-chan')!;

    expect(after.mood).toBe('sleeping');
    expect(after.energy).toBe(60);
  });

  test('autonomous dialogue respects quiet mode', () => {
    storage.setSetting('desktop_mode', 'quiet');
    expect(engine.getAutonomousDialogue('kage')).toBeNull();
  });

  test('natural mood decay drains energy when awake and wakes up when rested', () => {
    storage.updateCharacter('kage', { mood: 'idle', energy: 50 });
    storage.updateCharacter('kage-chan', { mood: 'sleeping', energy: 92 });

    engine.naturalMoodDecay();

    expect(storage.getCharacter('kage')!.energy).toBe(49);
    expect(storage.getCharacter('kage-chan')!.energy).toBe(97);
    expect(storage.getCharacter('kage-chan')!.mood).toBe('idle');
  });
});
