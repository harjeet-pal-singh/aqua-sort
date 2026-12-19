import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_SETTINGS } from '../src/game/engine';
import {
  addExtraSortTube,
  applyPour,
  canPour,
  createSortGameState,
  getSortHint,
  isPuzzleComplete,
  SORT_LEVELS,
  SortLevelConfig,
  undoSortMove,
} from '../src/game/sortEngine';
import {
  DEFAULT_PROGRESS,
  loadProgress,
  sanitizeProgress,
  saveProgress,
  StorageAdapter,
} from '../src/storage/persistence';

function createMemoryStorage(initial: Record<string, string> = {}): StorageAdapter {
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

test('all 50 Liquid Sort levels have valid liquid layer counts and start unsolved', () => {
  assert.equal(SORT_LEVELS.length, 50);
  for (const lvl of SORT_LEVELS) {
    assert.equal(isPuzzleComplete(lvl.initialTubes, lvl.capacity), false);
    const counts = new Map<string, number>();
    for (const tube of lvl.initialTubes) {
      for (const layer of tube) {
        counts.set(layer, (counts.get(layer) ?? 0) + 1);
      }
    }
    for (const [color, count] of counts.entries()) {
      assert.equal(
        count,
        lvl.capacity,
        `Level ${lvl.id} color ${color} has ${count} layers, expected ${lvl.capacity}`
      );
    }
  }
});

test('multi-layer liquid pour moves contiguous matching top layers and undo restores them', () => {
  const level: SortLevelConfig = {
    id: 1,
    title: 'Multi Pour',
    capacity: 4,
    initialTubes: [['teal', 'coral', 'coral'], ['coral'], []],
  };
  let state = createSortGameState(level);
  const res = applyPour(state, 0, 1);
  assert.equal(res.moved, true);
  assert.equal(res.pouredCount, 2);
  assert.deepEqual(res.state.tubes, [['teal'], ['coral', 'coral', 'coral'], []]);

  state = undoSortMove(res.state);
  assert.deepEqual(state.tubes, [['teal', 'coral', 'coral'], ['coral'], []]);
});

test('addExtraSortTube adds one empty glass at most once per level', () => {
  let state = createSortGameState(SORT_LEVELS[0]);
  const initialLen = state.tubes.length;
  state = addExtraSortTube(state);
  assert.equal(state.tubes.length, initialLen + 1);
  assert.equal(state.extraTubeUsed, true);

  state = addExtraSortTube(state);
  assert.equal(state.tubes.length, initialLen + 1);
});

test('getSortHint returns a valid move', () => {
  const state = createSortGameState(SORT_LEVELS[0]);
  const hint = getSortHint(state);
  assert.ok(hint !== null);
  if (hint) {
    assert.equal(canPour(state.tubes, hint.from, hint.to, state.capacity), true);
  }
});

test('persistence saves, loads, and recovers safely from missing or corrupted data', async () => {
  const memory = createMemoryStorage();
  const emptyLoaded = await loadProgress(SORT_LEVELS.length, memory);
  assert.deepEqual(emptyLoaded, DEFAULT_PROGRESS);

  const toSave = {
    unlockedLevelId: 4,
    completedLevelIds: [1, 2, 3],
    currentLevelId: 4,
    settings: { ...DEFAULT_SETTINGS, soundEnabled: false, reducedMotion: true },
  };
  await saveProgress(toSave, memory);
  const reloaded = await loadProgress(SORT_LEVELS.length, memory);
  assert.deepEqual(reloaded, toSave);

  const corruptedStorage = createMemoryStorage({
    aqua_sort_progress_v2: '{not valid json!!!',
  });
  const recovered = await loadProgress(SORT_LEVELS.length, corruptedStorage);
  assert.deepEqual(recovered, DEFAULT_PROGRESS);

  // Levels beyond completedLevelIds.length + 1 must remain locked
  const clamped = sanitizeProgress(
    { unlockedLevelId: 999, completedLevelIds: [1, -5, 999], currentLevelId: 500 },
    SORT_LEVELS.length
  );
  assert.equal(clamped.unlockedLevelId, 2);
  assert.deepEqual(clamped.completedLevelIds, [1]);
  assert.equal(clamped.currentLevelId, 2);
});
