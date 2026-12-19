"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const strict_1 = __importDefault(require("node:assert/strict"));
const node_test_1 = __importDefault(require("node:test"));
const engine_1 = require("../src/game/engine");
const sortEngine_1 = require("../src/game/sortEngine");
const persistence_1 = require("../src/storage/persistence");
function createMemoryStorage(initial = {}) {
    const store = { ...initial };
    return {
        async getItem(key) {
            return key in store ? store[key] : null;
        },
        async setItem(key, value) {
            store[key] = value;
        },
        async removeItem(key) {
            delete store[key];
        },
    };
}
(0, node_test_1.default)('all 50 Liquid Sort levels have valid liquid layer counts and start unsolved', () => {
    strict_1.default.equal(sortEngine_1.SORT_LEVELS.length, 50);
    for (const lvl of sortEngine_1.SORT_LEVELS) {
        strict_1.default.equal((0, sortEngine_1.isPuzzleComplete)(lvl.initialTubes, lvl.capacity), false);
        const counts = new Map();
        for (const tube of lvl.initialTubes) {
            for (const layer of tube) {
                counts.set(layer, (counts.get(layer) ?? 0) + 1);
            }
        }
        for (const [color, count] of counts.entries()) {
            strict_1.default.equal(count, lvl.capacity, `Level ${lvl.id} color ${color} has ${count} layers, expected ${lvl.capacity}`);
        }
    }
});
(0, node_test_1.default)('multi-layer liquid pour moves contiguous matching top layers and undo restores them', () => {
    const level = {
        id: 1,
        title: 'Multi Pour',
        capacity: 4,
        initialTubes: [['teal', 'coral', 'coral'], ['coral'], []],
    };
    let state = (0, sortEngine_1.createSortGameState)(level);
    const res = (0, sortEngine_1.applyPour)(state, 0, 1);
    strict_1.default.equal(res.moved, true);
    strict_1.default.equal(res.pouredCount, 2);
    strict_1.default.deepEqual(res.state.tubes, [['teal'], ['coral', 'coral', 'coral'], []]);
    state = (0, sortEngine_1.undoSortMove)(res.state);
    strict_1.default.deepEqual(state.tubes, [['teal', 'coral', 'coral'], ['coral'], []]);
});
(0, node_test_1.default)('addExtraSortTube adds one empty glass at most once per level', () => {
    let state = (0, sortEngine_1.createSortGameState)(sortEngine_1.SORT_LEVELS[0]);
    const initialLen = state.tubes.length;
    state = (0, sortEngine_1.addExtraSortTube)(state);
    strict_1.default.equal(state.tubes.length, initialLen + 1);
    strict_1.default.equal(state.extraTubeUsed, true);
    state = (0, sortEngine_1.addExtraSortTube)(state);
    strict_1.default.equal(state.tubes.length, initialLen + 1);
});
(0, node_test_1.default)('getSortHint returns a valid move', () => {
    const state = (0, sortEngine_1.createSortGameState)(sortEngine_1.SORT_LEVELS[0]);
    const hint = (0, sortEngine_1.getSortHint)(state);
    strict_1.default.ok(hint !== null);
    if (hint) {
        strict_1.default.equal((0, sortEngine_1.canPour)(state.tubes, hint.from, hint.to, state.capacity), true);
    }
});
(0, node_test_1.default)('persistence saves, loads, and recovers safely from missing or corrupted data', async () => {
    const memory = createMemoryStorage();
    const emptyLoaded = await (0, persistence_1.loadProgress)(sortEngine_1.SORT_LEVELS.length, memory);
    strict_1.default.deepEqual(emptyLoaded, persistence_1.DEFAULT_PROGRESS);
    const toSave = {
        unlockedLevelId: 4,
        completedLevelIds: [1, 2, 3],
        currentLevelId: 4,
        settings: { ...engine_1.DEFAULT_SETTINGS, soundEnabled: false, reducedMotion: true },
    };
    await (0, persistence_1.saveProgress)(toSave, memory);
    const reloaded = await (0, persistence_1.loadProgress)(sortEngine_1.SORT_LEVELS.length, memory);
    strict_1.default.deepEqual(reloaded, toSave);
    const corruptedStorage = createMemoryStorage({
        aqua_sort_progress_v2: '{not valid json!!!',
    });
    const recovered = await (0, persistence_1.loadProgress)(sortEngine_1.SORT_LEVELS.length, corruptedStorage);
    strict_1.default.deepEqual(recovered, persistence_1.DEFAULT_PROGRESS);
    // Levels beyond completedLevelIds.length + 1 must remain locked
    const clamped = (0, persistence_1.sanitizeProgress)({ unlockedLevelId: 999, completedLevelIds: [1, -5, 999], currentLevelId: 500 }, sortEngine_1.SORT_LEVELS.length);
    strict_1.default.equal(clamped.unlockedLevelId, 2);
    strict_1.default.deepEqual(clamped.completedLevelIds, [1]);
    strict_1.default.equal(clamped.currentLevelId, 2);
});
