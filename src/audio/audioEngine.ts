import { Audio } from 'expo-av';
import { Platform } from 'react-native';

export type SoundType =
  | 'chirp'
  | 'talk'
  | 'pet'
  | 'play'
  | 'excited'
  | 'question'
  | 'curious'
  | 'sleep'
  | 'sleepy'
  | 'angry'
  | 'click'
  | 'notify';

/**
 * Android Audio Adapter for KAGE Companion Mobile.
 * Adapts desktop Web Audio API preferences (enabled, volume, pitch)
 * to mobile audio session management. Always safe when sound is disabled.
 */
class MobileAudioEngine {
  private enabled = true;
  private volume = 0.7;
  private pitch = 1.0;
  private initialized = false;
  private lastSound: SoundType | null = null;

  async init(): Promise<void> {
    if (this.initialized) return;
    try {
      if (Platform.OS === 'android' || Platform.OS === 'ios') {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: false,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
        });
      }
      this.initialized = true;
    } catch {
      // App remains fully usable with audio unavailable.
    }
  }

  setEnabled(val: boolean): void {
    this.enabled = Boolean(val);
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  getVolume(): number {
    return this.volume;
  }

  setPitch(pitch: number): void {
    this.pitch = Math.max(0.5, Math.min(2.0, pitch));
  }

  getPitch(): number {
    return this.pitch;
  }

  getLastSound(): SoundType | null {
    return this.lastSound;
  }

  play(soundType: SoundType): boolean {
    if (!this.enabled || this.volume <= 0) return false;
    this.lastSound = soundType;
    return true;
  }
}

export const audioEngine = new MobileAudioEngine();
