import {
  getStatesForCharacter,
  KAGE_CHAN_STATES,
  KAGE_STATES,
  normalizeState,
} from '../src/engine/characterStates';

describe('Character States', () => {
  test('supports 15+ states for both KAGE and KAGE-CHAN', () => {
    expect(KAGE_STATES.length).toBeGreaterThanOrEqual(15);
    expect(KAGE_CHAN_STATES.length).toBeGreaterThanOrEqual(15);
    expect(getStatesForCharacter('kage').length).toBe(KAGE_STATES.length);
    expect(getStatesForCharacter('kage-chan').length).toBe(KAGE_CHAN_STATES.length);
  });

  test('normalizes known and fallback states', () => {
    expect(normalizeState('kage', 'demon')).toBe('demon');
    expect(normalizeState('kage-chan', 'angry-mode')).toBe('angry-mode');
    expect(normalizeState('kage', 'talking')).toBe('happy');
    expect(normalizeState('kage', 'nonexistent_state')).toBe('idle');
  });
});
