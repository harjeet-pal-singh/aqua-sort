export const STORAGE_KEY = 'aqua_sort_progress_v2';

import { DEFAULT_SETTINGS } from '../game/engine';
import { SavedProgress, UserSettings } from '../game/types';

export type StorageAdapter = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

function getDefaultAdapter(): StorageAdapter {
  // Lazy-require so pure unit tests in Node can inject a memory StorageAdapter without loading RN native modules
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('@react-native-async-storage/async-storage').default as StorageAdapter;
}

export const DEFAULT_PROGRESS: SavedProgress = {
  unlockedLevelId: 1,
  completedLevelIds: [],
  currentLevelId: 1,
  settings: DEFAULT_SETTINGS,
};

export function sanitizeProgress(raw: unknown, maxLevelId: number): SavedProgress {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROGRESS, settings: { ...DEFAULT_SETTINGS } };
  }

  const record = raw as Record<string, unknown>;
  const rawSettings =
    record.settings && typeof record.settings === 'object'
      ? (record.settings as Record<string, unknown>)
      : {};

  const settings: UserSettings = {
    soundEnabled:
      typeof rawSettings.soundEnabled === 'boolean'
        ? rawSettings.soundEnabled
        : DEFAULT_SETTINGS.soundEnabled,
    musicEnabled:
      typeof rawSettings.musicEnabled === 'boolean'
        ? rawSettings.musicEnabled
        : DEFAULT_SETTINGS.musicEnabled,
    hapticsEnabled:
      typeof rawSettings.hapticsEnabled === 'boolean'
        ? rawSettings.hapticsEnabled
        : DEFAULT_SETTINGS.hapticsEnabled,
    reducedMotion:
      typeof rawSettings.reducedMotion === 'boolean'
        ? rawSettings.reducedMotion
        : DEFAULT_SETTINGS.reducedMotion,
  };

  const completedLevelIds = Array.isArray(record.completedLevelIds)
    ? Array.from(
        new Set(
          record.completedLevelIds.filter(
            (id): id is number =>
              typeof id === 'number' && Number.isInteger(id) && id >= 1 && id <= maxLevelId
          )
        )
      ).sort((a, b) => a - b)
    : [];

  const maxAllowedUnlocked = Math.min(maxLevelId, completedLevelIds.length + 1);
  const unlockedLevelId =
    typeof record.unlockedLevelId === 'number' &&
    Number.isInteger(record.unlockedLevelId) &&
    record.unlockedLevelId >= 1
      ? Math.min(record.unlockedLevelId, maxAllowedUnlocked)
      : 1;

  const currentLevelId =
    typeof record.currentLevelId === 'number' &&
    Number.isInteger(record.currentLevelId) &&
    record.currentLevelId >= 1
      ? Math.min(record.currentLevelId, unlockedLevelId)
      : unlockedLevelId;

  return {
    unlockedLevelId,
    completedLevelIds,
    currentLevelId,
    settings,
  };
}

export async function loadProgress(
  maxLevelId: number,
  adapter: StorageAdapter = getDefaultAdapter()
): Promise<SavedProgress> {
  try {
    const raw = await adapter.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_PROGRESS, settings: { ...DEFAULT_SETTINGS } };
    }
    const parsed = JSON.parse(raw);
    return sanitizeProgress(parsed, maxLevelId);
  } catch {
    // Corrupted JSON or storage error must never crash the app
    return { ...DEFAULT_PROGRESS, settings: { ...DEFAULT_SETTINGS } };
  }
}

export async function saveProgress(
  progress: SavedProgress,
  adapter: StorageAdapter = getDefaultAdapter()
): Promise<void> {
  try {
    await adapter.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Fail gracefully if storage is temporarily unavailable
  }
}

export async function resetProgress(
  adapter: StorageAdapter = getDefaultAdapter()
): Promise<SavedProgress> {
  const fresh: SavedProgress = { ...DEFAULT_PROGRESS, settings: { ...DEFAULT_SETTINGS } };
  try {
    await adapter.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return fresh;
}
