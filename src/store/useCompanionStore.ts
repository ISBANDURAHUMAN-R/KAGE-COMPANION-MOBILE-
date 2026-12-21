import { create } from 'zustand';
import { audioEngine, SoundType } from '../audio/audioEngine';
import { sqliteDb } from '../database/db';
import { MemoryStorageAdapter } from '../database/memoryAdapter';
import { AutonomousEngine } from '../engine/autonomousEngine';
import { PersonalityEngine } from '../engine/personalityEngine';
import { RelationshipEngine } from '../engine/relationshipEngine';
import {
  hasOverlayPermission,
  isFloatingCompanionRunning,
  isNativeOverlaySupported,
  startFloatingCompanion,
  stopFloatingCompanion,
  updateFloatingCompanionState,
} from '../native/floatingCompanion';
import {
  CharacterId,
  CharacterRecord,
  InteractionLog,
  InteractionType,
  StorageAdapter,
} from '../types/companion';

interface CompanionStoreState {
  initialized: boolean;
  activeCharacterId: CharacterId;
  characters: Record<CharacterId, CharacterRecord | null>;
  settings: Record<string, string>;
  recentInteractions: InteractionLog[];
  lastDialogue: string;
  lastAnim: string;
  overlayPermissionGranted: boolean;
  overlayRunning: boolean;
  overlaySupported: boolean;

  initialize: () => Promise<void>;
  setActiveCharacter: (id: CharacterId) => void;
  interact: (type: InteractionType) => void;
  triggerAutonomousDialogue: () => void;
  triggerCrossInteraction: () => { initiator: CharacterId; text: string; reply: string } | null;
  updateSetting: (key: string, value: string) => void;
  updateCharacterScale: (id: CharacterId, scale: number) => void;
  toggleCharacterEnabled: (id: CharacterId, enabled: boolean) => void;
  refreshOverlayStatus: () => Promise<void>;
  enableOverlay: () => Promise<boolean>;
  disableOverlay: () => Promise<void>;
  clearHistory: () => void;
}

let storage: StorageAdapter = new MemoryStorageAdapter();
let personalityEngine = new PersonalityEngine(storage);
let relationshipEngine = new RelationshipEngine(storage);
let autonomousEngine = new AutonomousEngine(storage, personalityEngine);

function syncAudioFromSettings(settings: Record<string, string>) {
  audioEngine.setEnabled(settings.sound_enabled !== 'false');
  audioEngine.setVolume(parseFloat(settings.sound_volume ?? '0.7'));
  audioEngine.setPitch(parseFloat(settings.voice_pitch ?? '1.0'));
}

export const useCompanionStore = create<CompanionStoreState>((set, get) => ({
  initialized: false,
  activeCharacterId: 'kage-chan',
  characters: { kage: null, 'kage-chan': null },
  settings: {},
  recentInteractions: [],
  lastDialogue: "I'm always here for you ♡",
  lastAnim: 'idle',
  overlayPermissionGranted: false,
  overlayRunning: false,
  overlaySupported: isNativeOverlaySupported(),

  initialize: async () => {
    try {
      sqliteDb.init('kage.sqlite');
      storage = sqliteDb;
    } catch {
      storage = new MemoryStorageAdapter();
    }

    personalityEngine = new PersonalityEngine(storage);
    relationshipEngine = new RelationshipEngine(storage);
    autonomousEngine = new AutonomousEngine(storage, personalityEngine);

    await audioEngine.init();
    const settings = storage.getAllSettings();
    syncAudioFromSettings(settings);

    const activeId = (settings.active_character as CharacterId) || 'kage-chan';
    const kage = storage.getCharacter('kage');
    const kageChan = storage.getCharacter('kage-chan');
    const recentInteractions = storage.getRecentInteractions(25);

    autonomousEngine.start((event) => {
      if (event.characterId === get().activeCharacterId) {
        set({ lastAnim: event.anim });
      }
    });

    const overlayPermissionGranted = await hasOverlayPermission();
    const overlayRunning = await isFloatingCompanionRunning();

    set({
      initialized: true,
      activeCharacterId: activeId,
      characters: { kage, 'kage-chan': kageChan },
      settings,
      recentInteractions,
      overlayPermissionGranted,
      overlayRunning,
      overlaySupported: isNativeOverlaySupported(),
    });
  },

  setActiveCharacter: (id: CharacterId) => {
    storage.setSetting('active_character', id);
    const char = storage.getCharacter(id);
    audioEngine.play('click');
    set((state) => ({
      activeCharacterId: id,
      settings: { ...state.settings, active_character: id },
      lastAnim: char?.mood || 'idle',
    }));
  },

  interact: (type: InteractionType) => {
    const { activeCharacterId } = get();
    const result = personalityEngine.handleInteraction(activeCharacterId, type);
    if (!result) return;

    const soundMap: Record<InteractionType, SoundType> = {
      pet: 'pet',
      talk: 'talk',
      play: 'play',
      question: 'question',
      sleep: 'sleep',
      dismiss: 'click',
    };
    audioEngine.play(soundMap[type] || 'chirp');

    const updated = storage.getCharacter(activeCharacterId);
    if (get().overlayRunning && updated) {
      updateFloatingCompanionState(activeCharacterId, updated.mood, updated.scale);
    }

    set((state) => ({
      lastDialogue: result.text,
      lastAnim: result.anim,
      characters: {
        ...state.characters,
        [activeCharacterId]: updated,
      },
      recentInteractions: storage.getRecentInteractions(25),
    }));
  },

  triggerAutonomousDialogue: () => {
    const { activeCharacterId } = get();
    const result = personalityEngine.getAutonomousDialogue(activeCharacterId);
    if (!result) return;
    audioEngine.play('chirp');
    const updated = storage.getCharacter(activeCharacterId);
    set((state) => ({
      lastDialogue: result.text,
      lastAnim: result.anim,
      characters: { ...state.characters, [activeCharacterId]: updated },
    }));
  },

  triggerCrossInteraction: () => {
    const scene = relationshipEngine.getNextCrossInteraction();
    if (!scene) return null;
    audioEngine.play('notify');
    set({
      lastDialogue: `[${scene.initiator === 'kage' ? 'KAGE' : 'KAGE-CHAN'}] ${scene.first.text}\n[${scene.recipient === 'kage' ? 'KAGE' : 'KAGE-CHAN'}] ${scene.reply.text}`,
      lastAnim: scene.first.anim,
    });
    return {
      initiator: scene.initiator,
      text: scene.first.text,
      reply: scene.reply.text,
    };
  },

  updateSetting: (key: string, value: string) => {
    storage.setSetting(key, value);
    const settings = storage.getAllSettings();
    syncAudioFromSettings(settings);
    if (key === 'interaction_interval') {
      autonomousEngine.restartTimer();
    }
    set({ settings });
  },

  updateCharacterScale: (id: CharacterId, scale: number) => {
    const clamped = Math.max(0.6, Math.min(1.8, Number(scale.toFixed(2))));
    storage.updateCharacter(id, { scale: clamped });
    const updated = storage.getCharacter(id);
    if (get().overlayRunning && updated) {
      updateFloatingCompanionState(id, updated.mood, clamped);
    }
    set((state) => ({
      characters: { ...state.characters, [id]: updated },
    }));
  },

  toggleCharacterEnabled: (id: CharacterId, enabled: boolean) => {
    storage.updateCharacter(id, { enabled: enabled ? 1 : 0 });
    const updated = storage.getCharacter(id);
    set((state) => ({
      characters: { ...state.characters, [id]: updated },
    }));
  },

  refreshOverlayStatus: async () => {
    const granted = await hasOverlayPermission();
    const running = await isFloatingCompanionRunning();
    set({ overlayPermissionGranted: granted, overlayRunning: running });
  },

  enableOverlay: async () => {
    const { activeCharacterId, characters, settings } = get();
    const char = characters[activeCharacterId];
    const x = parseInt(settings.overlay_x || '40', 10);
    const y = parseInt(settings.overlay_y || '220', 10);
    const started = await startFloatingCompanion(activeCharacterId, char?.scale ?? 1.0, x, y);
    if (started) {
      storage.setSetting('overlay_enabled', 'true');
      set((state) => ({
        overlayRunning: true,
        settings: { ...state.settings, overlay_enabled: 'true' },
      }));
    }
    return started;
  },

  disableOverlay: async () => {
    await stopFloatingCompanion();
    storage.setSetting('overlay_enabled', 'false');
    set((state) => ({
      overlayRunning: false,
      settings: { ...state.settings, overlay_enabled: 'false' },
    }));
  },

  clearHistory: () => {
    storage.clearHistory();
    set({ recentInteractions: [] });
  },
}));
