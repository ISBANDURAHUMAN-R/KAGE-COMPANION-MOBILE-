import { CharacterId } from '../types/companion';

/**
 * All supported character states matching the copied desktop sprite sheets.
 * KAGE supports 28 states; KAGE-CHAN supports 20+ states.
 */
export const KAGE_STATES = [
  'idle',
  'happy',
  'angry',
  'sad',
  'sleepy',
  'sleeping',
  'curious',
  'teasing',
  'excited',
  'blushing',
  'bored',
  'coding',
  'coffee',
  'crying',
  'demon',
  'fireball',
  'gaming',
  'hacking',
  'idea',
  'love',
  'music',
  'scared',
  'shield',
  'snack',
  'sunglasses',
  'surprised',
  'thinking',
  'walking',
] as const;

export const KAGE_CHAN_STATES = [
  'idle',
  'happy',
  'angry',
  'angry-mode',
  'sad',
  'sleepy',
  'sleeping',
  'curious',
  'teasing',
  'excited',
  'blushing',
  'coding',
  'coffee',
  'gaming',
  'love',
  'music',
  'shocked',
  'sitting',
  'sunglasses',
  'surprised',
  'walking',
] as const;

export type KageState = (typeof KAGE_STATES)[number];
export type KageChanState = (typeof KAGE_CHAN_STATES)[number];
export type CharacterState = KageState | KageChanState;

export const STATE_LABELS: Record<string, string> = {
  idle: 'Idle',
  happy: 'Happy',
  angry: 'Angry',
  'angry-mode': 'Angry Mode',
  sad: 'Sad',
  sleepy: 'Sleepy',
  sleeping: 'Sleeping',
  curious: 'Curious',
  teasing: 'Teasing',
  excited: 'Excited',
  blushing: 'Blushing',
  bored: 'Bored',
  coding: 'Coding',
  coffee: 'Coffee Break',
  crying: 'Crying',
  demon: 'Demon Mode',
  fireball: 'Fireball',
  gaming: 'Gaming',
  hacking: 'Hacking',
  idea: 'Idea!',
  love: 'Affectionate',
  music: 'Listening to Music',
  scared: 'Scared',
  shield: 'Shielded',
  shocked: 'Shocked',
  sitting: 'Sitting',
  snack: 'Snacking',
  sunglasses: 'Cool Mode',
  surprised: 'Surprised',
  thinking: 'Thinking',
  walking: 'Walking',
};

export function getStatesForCharacter(characterId: CharacterId): readonly string[] {
  return characterId === 'kage' ? KAGE_STATES : KAGE_CHAN_STATES;
}

export function normalizeState(characterId: CharacterId, mood: string): string {
  const valid = getStatesForCharacter(characterId);
  if (valid.includes(mood)) return mood;
  if (mood === 'talking') return 'happy';
  return 'idle';
}
