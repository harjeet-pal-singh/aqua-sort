"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_SETTINGS = void 0;
exports.createInitialGameState = createInitialGameState;
exports.getTargetCapacity = getTargetCapacity;
exports.getObjectsInTarget = getObjectsInTarget;
exports.validatePlacement = validatePlacement;
exports.applyPlacement = applyPlacement;
exports.undoLastMove = undoLastMove;
exports.restartLevel = restartLevel;
exports.getHint = getHint;
exports.validateLevelSolvable = validateLevelSolvable;
exports.DEFAULT_SETTINGS = {
    soundEnabled: true,
    musicEnabled: false,
    hapticsEnabled: true,
    reducedMotion: false,
};
function createInitialGameState(level, settings = exports.DEFAULT_SETTINGS) {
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
function getTargetCapacity(level, target) {
    if (typeof target.capacity === 'number') {
        return target.capacity;
    }
    return level.mode === 'tidy' ? 1 : level.objects.length;
}
function getObjectsInTarget(state, targetId) {
    return state.placedObjectIds.filter((objId) => state.placements[objId] === targetId);
}
function validatePlacement(level, state, objectId, targetId) {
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
function applyPlacement(level, state, objectId, targetId) {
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
    const nextHistory = [...state.moveHistory, { objectId, targetId }];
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
function undoLastMove(level, state) {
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
function restartLevel(level, settings) {
    return createInitialGameState(level, settings);
}
function getHint(level, state) {
    if (state.isLevelComplete) {
        return null;
    }
    if (level.hint) {
        const authoredCheck = validatePlacement(level, state, level.hint.objectId, level.hint.targetId);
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
/**
 * Validates that every authored object in a level can be simultaneously placed
 * into valid target slots respecting target capacities (maximum bipartite matching).
 */
function validateLevelSolvable(level) {
    const errors = [];
    if (level.objects.length === 0) {
        errors.push(`Level ${level.id}: must have at least one object.`);
    }
    if (level.targets.length === 0) {
        errors.push(`Level ${level.id}: must have at least one target.`);
    }
    const objectIds = new Set();
    for (const obj of level.objects) {
        if (objectIds.has(obj.id)) {
            errors.push(`Level ${level.id}: duplicate object id "${obj.id}".`);
        }
        objectIds.add(obj.id);
    }
    const targetIds = new Set();
    for (const target of level.targets) {
        if (targetIds.has(target.id)) {
            errors.push(`Level ${level.id}: duplicate target id "${target.id}".`);
        }
        targetIds.add(target.id);
    }
    // Expand each target into individual capacity slots for bipartite matching
    const slotToTarget = [];
    const slotAccepts = [];
    for (const target of level.targets) {
        const cap = getTargetCapacity(level, target);
        for (let i = 0; i < cap; i++) {
            slotToTarget.push(target.id);
            slotAccepts.push(target.accepts);
        }
    }
    if (slotToTarget.length < level.objects.length) {
        errors.push(`Level ${level.id}: total target capacity (${slotToTarget.length}) is less than object count (${level.objects.length}).`);
    }
    // Standard augmenting-path bipartite matching
    const slotAssignedObject = new Array(slotToTarget.length).fill(-1);
    const tryAssign = (objIdx, visited) => {
        const obj = level.objects[objIdx];
        for (let slotIdx = 0; slotIdx < slotToTarget.length; slotIdx++) {
            if (visited[slotIdx])
                continue;
            if (!slotAccepts[slotIdx].includes(obj.category))
                continue;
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
        }
        else {
            errors.push(`Level ${level.id}: object "${level.objects[objIdx].id}" (category "${level.objects[objIdx].category}") has no available valid target.`);
        }
    }
    if (level.hint) {
        const initial = createInitialGameState(level);
        const hintCheck = validatePlacement(level, initial, level.hint.objectId, level.hint.targetId);
        if (!hintCheck.valid) {
            errors.push(`Level ${level.id}: authored hint (${level.hint.objectId} -> ${level.hint.targetId}) is invalid (${hintCheck.reason}).`);
        }
    }
    if (errors.length > 0 || matched !== level.objects.length) {
        return { solvable: false, errors };
    }
    return { solvable: true };
}
