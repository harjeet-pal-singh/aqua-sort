import {
  GameState,
  LevelDefinition,
  MoveRecord,
  PuzzleObject,
  TargetSlot,
  UserSettings,
} from './types';

export const DEFAULT_SETTINGS: UserSettings = {
  soundEnabled: true,
  musicEnabled: false,
  hapticsEnabled: true,
  reducedMotion: false,
};

export function createInitialGameState(
  level: LevelDefinition,
  settings: UserSettings = DEFAULT_SETTINGS
): GameState {
  return {
    currentLevelId: level.id,
    placedObjectIds: [],
    placements: {},
    moveHistory: [],
    isLevelComplete: false,
    selectedObjectId: null,
    settings,
  };
}

export function getTargetCapacity(level: LevelDefinition, target: TargetSlot): number {
  if (typeof target.capacity === 'number') {
    return target.capacity;
  }
  return level.mode === 'tidy' ? 1 : level.objects.length;
}

export function getObjectsInTarget(state: GameState, targetId: string): string[] {
  return state.placedObjectIds.filter((objId) => state.placements[objId] === targetId);
}

export type PlacementValidation =
  | { valid: true; object: PuzzleObject; target: TargetSlot }
  | {
      valid: false;
      reason:
        | 'already_complete'
        | 'object_not_found'
        | 'target_not_found'
        | 'already_placed'
        | 'target_full'
        | 'category_mismatch';
    };

export function validatePlacement(
  level: LevelDefinition,
  state: GameState,
  objectId: string,
  targetId: string
): PlacementValidation {
  if (state.isLevelComplete) {
    return { valid: false, reason: 'already_complete' };
  }

  const object = level.objects.find((o) => o.id === objectId);
  if (!object) {
    return { valid: false, reason: 'object_not_found' };
  }

  const target = level.targets.find((t) => t.id === targetId);
  if (!target) {
    return { valid: false, reason: 'target_not_found' };
  }

  if (state.placedObjectIds.includes(objectId)) {
    return { valid: false, reason: 'already_placed' };
  }

  const currentCount = getObjectsInTarget(state, targetId).length;
  const capacity = getTargetCapacity(level, target);
  if (currentCount >= capacity) {
    return { valid: false, reason: 'target_full' };
  }

  if (!target.accepts.includes(object.category)) {
    return { valid: false, reason: 'category_mismatch' };
  }

  return { valid: true, object, target };
}

export function applyPlacement(
  level: LevelDefinition,
  state: GameState,
  objectId: string,
  targetId: string
): { state: GameState; accepted: boolean; reason?: string } {
  const check = validatePlacement(level, state, objectId, targetId);
  if (!check.valid) {
    return {
      state: { ...state, selectedObjectId: null },
      accepted: false,
      reason: check.reason,
    };
  }

  const nextPlacedIds = [...state.placedObjectIds, objectId];
  const nextPlacements = { ...state.placements, [objectId]: targetId };
  const nextHistory: MoveRecord[] = [...state.moveHistory, { objectId, targetId }];
  const isLevelComplete = nextPlacedIds.length === level.objects.length;

  return {
    accepted: true,
    state: {
      ...state,
      placedObjectIds: nextPlacedIds,
      placements: nextPlacements,
      moveHistory: nextHistory,
      isLevelComplete,
      selectedObjectId: null,
    },
  };
}

export function undoLastMove(level: LevelDefinition, state: GameState): GameState {
  if (state.moveHistory.length === 0) {
    return state;
  }

  const nextHistory = state.moveHistory.slice(0, -1);
  const lastMove = state.moveHistory[state.moveHistory.length - 1];
  const nextPlacedIds = state.placedObjectIds.filter((id) => id !== lastMove.objectId);
  const nextPlacements = { ...state.placements };
  delete nextPlacements[lastMove.objectId];

  return {
    ...state,
    placedObjectIds: nextPlacedIds,
    placements: nextPlacements,
    moveHistory: nextHistory,
    isLevelComplete: nextPlacedIds.length === level.objects.length,
    selectedObjectId: null,
  };
}

export function restartLevel(level: LevelDefinition, settings: UserSettings): GameState {
  return createInitialGameState(level, settings);
}

export function getHint(
  level: LevelDefinition,
  state: GameState
): { objectId: string; targetId: string } | null {
  if (state.isLevelComplete) {
    return null;
  }

  if (level.hint) {
    const authoredCheck = validatePlacement(
      level,
      state,
      level.hint.objectId,
      level.hint.targetId
    );
    if (authoredCheck.valid) {
      return level.hint;
    }
  }

  for (const obj of level.objects) {
    if (state.placedObjectIds.includes(obj.id)) {
      continue;
    }
    for (const target of level.targets) {
      const check = validatePlacement(level, state, obj.id, target.id);
      if (check.valid) {
        return { objectId: obj.id, targetId: target.id };
      }
    }
  }

  return null;
}

export type SolvabilityResult =
  | { solvable: true }
  | { solvable: false; errors: string[] };

/**
 * Validates that every authored object in a level can be simultaneously placed
 * into valid target slots respecting target capacities (maximum bipartite matching).
 */
export function validateLevelSolvable(level: LevelDefinition): SolvabilityResult {
  const errors: string[] = [];

  if (level.objects.length === 0) {
    errors.push(`Level ${level.id}: must have at least one object.`);
  }
  if (level.targets.length === 0) {
    errors.push(`Level ${level.id}: must have at least one target.`);
  }

  const objectIds = new Set<string>();
  for (const obj of level.objects) {
    if (objectIds.has(obj.id)) {
      errors.push(`Level ${level.id}: duplicate object id "${obj.id}".`);
    }
    objectIds.add(obj.id);
  }

  const targetIds = new Set<string>();
  for (const target of level.targets) {
    if (targetIds.has(target.id)) {
      errors.push(`Level ${level.id}: duplicate target id "${target.id}".`);
    }
    targetIds.add(target.id);
  }

  // Expand each target into individual capacity slots for bipartite matching
  const slotToTarget: string[] = [];
  const slotAccepts: string[][] = [];
  for (const target of level.targets) {
    const cap = getTargetCapacity(level, target);
    for (let i = 0; i < cap; i++) {
      slotToTarget.push(target.id);
      slotAccepts.push(target.accepts);
    }
  }

  if (slotToTarget.length < level.objects.length) {
    errors.push(
      `Level ${level.id}: total target capacity (${slotToTarget.length}) is less than object count (${level.objects.length}).`
    );
  }

  // Standard augmenting-path bipartite matching
  const slotAssignedObject: number[] = new Array(slotToTarget.length).fill(-1);

  const tryAssign = (objIdx: number, visited: boolean[]): boolean => {
    const obj = level.objects[objIdx];
    for (let slotIdx = 0; slotIdx < slotToTarget.length; slotIdx++) {
      if (visited[slotIdx]) continue;
      if (!slotAccepts[slotIdx].includes(obj.category)) continue;

      visited[slotIdx] = true;
      if (slotAssignedObject[slotIdx] === -1 || tryAssign(slotAssignedObject[slotIdx], visited)) {
        slotAssignedObject[slotIdx] = objIdx;
        return true;
      }
    }
    return false;
  };

  let matched = 0;
  for (let objIdx = 0; objIdx < level.objects.length; objIdx++) {
    const visited = new Array(slotToTarget.length).fill(false);
    if (tryAssign(objIdx, visited)) {
      matched++;
    } else {
      errors.push(
        `Level ${level.id}: object "${level.objects[objIdx].id}" (category "${level.objects[objIdx].category}") has no available valid target.`
      );
    }
  }

  if (level.hint) {
    const initial = createInitialGameState(level);
    const hintCheck = validatePlacement(level, initial, level.hint.objectId, level.hint.targetId);
    if (!hintCheck.valid) {
      errors.push(
        `Level ${level.id}: authored hint (${level.hint.objectId} -> ${level.hint.targetId}) is invalid (${hintCheck.reason}).`
      );
    }
  }

  if (errors.length > 0 || matched !== level.objects.length) {
    return { solvable: false, errors };
  }

  return { solvable: true };
}
