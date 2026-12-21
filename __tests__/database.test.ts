import { MemoryStorageAdapter } from '../src/database/memoryAdapter';
import { DEFAULT_SETTINGS, MIGRATIONS } from '../src/database/migrations';

describe('Database & Migrations', () => {
  test('has versioned migrations starting at v1', () => {
    expect(MIGRATIONS.length).toBeGreaterThanOrEqual(2);
    expect(MIGRATIONS[0].version).toBe(1);
    expect(MIGRATIONS[1].version).toBe(2);
  });

  test('persists settings, character updates, and interaction history', () => {
    const db = new MemoryStorageAdapter();
    expect(db.getSetting('desktop_mode')).toBe(DEFAULT_SETTINGS.desktop_mode);

    db.setSetting('desktop_mode', 'active');
    expect(db.getSetting('desktop_mode')).toBe('active');

    db.updateCharacter('kage-chan', { scale: 1.4, mood: 'excited' });
    expect(db.getCharacter('kage-chan')!.scale).toBe(1.4);
    expect(db.getCharacter('kage-chan')!.mood).toBe('excited');

    db.logInteraction('kage-chan', 'pet', 'idle', 'happy', 'Hehe!');
    expect(db.getInteractionCount('kage-chan')).toBe(1);
    expect(db.getRecentInteractions(5)[0].dialogue).toBe('Hehe!');

    db.clearHistory();
    expect(db.getInteractionCount()).toBe(0);
  });
});
