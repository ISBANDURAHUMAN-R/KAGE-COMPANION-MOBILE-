import { NativeModules, Platform } from 'react-native';

export interface OverlayPosition {
  x: number;
  y: number;
}

export interface FloatingCompanionNativeAPI {
  hasOverlayPermission(): Promise<boolean>;
  requestOverlayPermission(): Promise<boolean>;
  startOverlay(characterId: string, scale: number, x: number, y: number): Promise<boolean>;
  stopOverlay(): Promise<boolean>;
  isOverlayRunning(): Promise<boolean>;
  updateOverlayState(characterId: string, mood: string, scale: number): Promise<boolean>;
  getLastPosition(): Promise<OverlayPosition>;
  isIgnoringBatteryOptimizations(): Promise<boolean>;
  openBatteryOptimizationSettings(): Promise<boolean>;
}

const NativeModule: FloatingCompanionNativeAPI | undefined =
  Platform.OS === 'android' ? NativeModules.FloatingCompanionModule : undefined;

export function isNativeOverlaySupported(): boolean {
  return Platform.OS === 'android' && Boolean(NativeModule);
}

export async function hasOverlayPermission(): Promise<boolean> {
  if (!NativeModule) return false;
  try {
    return await NativeModule.hasOverlayPermission();
  } catch {
    return false;
  }
}

export async function requestOverlayPermission(): Promise<boolean> {
  if (!NativeModule) return false;
  try {
    return await NativeModule.requestOverlayPermission();
  } catch {
    return false;
  }
}

export async function startFloatingCompanion(
  characterId: string,
  scale: number,
  x: number,
  y: number
): Promise<boolean> {
  if (!NativeModule) return false;
  try {
    return await NativeModule.startOverlay(characterId, scale, x, y);
  } catch {
    return false;
  }
}

export async function stopFloatingCompanion(): Promise<boolean> {
  if (!NativeModule) return false;
  try {
    return await NativeModule.stopOverlay();
  } catch {
    return false;
  }
}

export async function isFloatingCompanionRunning(): Promise<boolean> {
  if (!NativeModule) return false;
  try {
    return await NativeModule.isOverlayRunning();
  } catch {
    return false;
  }
}

export async function updateFloatingCompanionState(
  characterId: string,
  mood: string,
  scale: number
): Promise<boolean> {
  if (!NativeModule) return false;
  try {
    return await NativeModule.updateOverlayState(characterId, mood, scale);
  } catch {
    return false;
  }
}

export async function getLastOverlayPosition(): Promise<OverlayPosition> {
  if (!NativeModule) return { x: 40, y: 220 };
  try {
    return await NativeModule.getLastPosition();
  } catch {
    return { x: 40, y: 220 };
  }
}

export async function requestIgnoreBatteryOptimizations(): Promise<boolean> {
  if (!NativeModule) return false;
  try {
    return await NativeModule.openBatteryOptimizationSettings();
  } catch {
    return false;
  }
}
