"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_PROGRESS = exports.STORAGE_KEY = void 0;
exports.sanitizeProgress = sanitizeProgress;
exports.loadProgress = loadProgress;
exports.saveProgress = saveProgress;
exports.resetProgress = resetProgress;
exports.STORAGE_KEY = 'aqua_sort_progress_v2';
const engine_1 = require("../game/engine");
function getDefaultAdapter() {
    // Lazy-require so pure unit tests in Node can inject a memory StorageAdapter without loading RN native modules
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('@react-native-async-storage/async-storage').default;
}
exports.DEFAULT_PROGRESS = {
    unlockedLevelId: 1,
    completedLevelIds: [],
    currentLevelId: 1,
    settings: engine_1.DEFAULT_SETTINGS,
};
function sanitizeProgress(raw, maxLevelId) {
    if (!raw || typeof raw !== 'object') {
        return { ...exports.DEFAULT_PROGRESS, settings: { ...engine_1.DEFAULT_SETTINGS } };
    }
    const record = raw;
    const rawSettings = record.settings && typeof record.settings === 'object'
        ? record.settings
        : {};
    const settings = {
        soundEnabled: typeof rawSettings.soundEnabled === 'boolean'
            ? rawSettings.soundEnabled
            : engine_1.DEFAULT_SETTINGS.soundEnabled,
        musicEnabled: typeof rawSettings.musicEnabled === 'boolean'
            ? rawSettings.musicEnabled
            : engine_1.DEFAULT_SETTINGS.musicEnabled,
        hapticsEnabled: typeof rawSettings.hapticsEnabled === 'boolean'
            ? rawSettings.hapticsEnabled
            : engine_1.DEFAULT_SETTINGS.hapticsEnabled,
        reducedMotion: typeof rawSettings.reducedMotion === 'boolean'
            ? rawSettings.reducedMotion
            : engine_1.DEFAULT_SETTINGS.reducedMotion,
    };
    const completedLevelIds = Array.isArray(record.completedLevelIds)
        ? Array.from(new Set(record.completedLevelIds.filter((id) => typeof id === 'number' && Number.isInteger(id) && id >= 1 && id <= maxLevelId))).sort((a, b) => a - b)
        : [];
    const maxAllowedUnlocked = Math.min(maxLevelId, completedLevelIds.length + 1);
    const unlockedLevelId = typeof record.unlockedLevelId === 'number' &&
        Number.isInteger(record.unlockedLevelId) &&
        record.unlockedLevelId >= 1
        ? Math.min(record.unlockedLevelId, maxAllowedUnlocked)
        : 1;
    const currentLevelId = typeof record.currentLevelId === 'number' &&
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
async function loadProgress(maxLevelId, adapter = getDefaultAdapter()) {
    try {
        const raw = await adapter.getItem(exports.STORAGE_KEY);
        if (!raw) {
            return { ...exports.DEFAULT_PROGRESS, settings: { ...engine_1.DEFAULT_SETTINGS } };
        }
        const parsed = JSON.parse(raw);
        return sanitizeProgress(parsed, maxLevelId);
    }
    catch {
        // Corrupted JSON or storage error must never crash the app
        return { ...exports.DEFAULT_PROGRESS, settings: { ...engine_1.DEFAULT_SETTINGS } };
    }
}
async function saveProgress(progress, adapter = getDefaultAdapter()) {
    try {
        await adapter.setItem(exports.STORAGE_KEY, JSON.stringify(progress));
    }
    catch {
        // Fail gracefully if storage is temporarily unavailable
    }
}
async function resetProgress(adapter = getDefaultAdapter()) {
    const fresh = { ...exports.DEFAULT_PROGRESS, settings: { ...engine_1.DEFAULT_SETTINGS } };
    try {
        await adapter.removeItem(exports.STORAGE_KEY);
    }
    catch {
        // Ignore
    }
    return fresh;
}
