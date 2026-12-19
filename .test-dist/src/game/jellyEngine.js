"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JELLY_LEVELS = exports.JELLY_VISUALS = void 0;
exports.createJellyState = createJellyState;
exports.isJellyTubeSolved = isJellyTubeSolved;
exports.isJellyBoardSolved = isJellyBoardSolved;
exports.canMoveJelly = canMoveJelly;
exports.getJellyMoveCount = getJellyMoveCount;
exports.applyJellyMove = applyJellyMove;
exports.undoJellyMove = undoJellyMove;
exports.addExtraJellyTube = addExtraJellyTube;
exports.getJellyHint = getJellyHint;
exports.generateJellyLevel = generateJellyLevel;
exports.JELLY_VISUALS = {
    ruby: {
        id: 'ruby',
        topColor: '#FF8FA3',
        bodyColor: '#FF4D6D',
        bottomColor: '#B81D40',
        symbol: '♥',
    },
    aqua: {
        id: 'aqua',
        topColor: '#72EFDD',
        bodyColor: '#00B4D8',
        bottomColor: '#0077B6',
        symbol: '★',
    },
    lemon: {
        id: 'lemon',
        topColor: '#FFE66D',
        bodyColor: '#FFB703',
        bottomColor: '#CC7A00',
        symbol: '▲',
    },
    grape: {
        id: 'grape',
        topColor: '#C77DFF',
        bodyColor: '#9D4EDD',
        bottomColor: '#5A189A',
        symbol: '◆',
    },
    mint: {
        id: 'mint',
        topColor: '#80ED99',
        bodyColor: '#2EC4B6',
        bottomColor: '#157A6E',
        symbol: '■',
    },
    peach: {
        id: 'peach',
        topColor: '#FFB5A7',
        bodyColor: '#F77F00',
        bottomColor: '#B55300',
        symbol: '●',
    },
    berry: {
        id: 'berry',
        topColor: '#FF70A6',
        bodyColor: '#E01E5A',
        bottomColor: '#960B37',
        symbol: '✦',
    },
    cobalt: {
        id: 'cobalt',
        topColor: '#90E0EF',
        bodyColor: '#3A86FF',
        bottomColor: '#1D4ED8',
        symbol: '✚',
    },
};
const ALL_JELLIES = [
    'aqua',
    'ruby',
    'lemon',
    'grape',
    'mint',
    'peach',
    'berry',
    'cobalt',
];
function createJellyState(level) {
    return {
        levelId: level.id,
        capacity: level.capacity,
        tubes: level.initialTubes.map((t) => [...t]),
        selectedTubeIndex: null,
        moveHistory: [],
        combo: 0,
        score: 0,
        extraTubeUsed: false,
        isComplete: isJellyBoardSolved(level.initialTubes, level.capacity),
    };
}
function isJellyTubeSolved(tube, capacity) {
    if (tube.length === 0)
        return true;
    if (tube.length !== capacity)
        return false;
    const first = tube[0];
    return tube.every((c) => c === first);
}
function isJellyBoardSolved(tubes, capacity) {
    return tubes.every((t) => isJellyTubeSolved(t, capacity));
}
function canMoveJelly(tubes, fromIdx, toIdx, capacity) {
    if (fromIdx === toIdx)
        return false;
    const fromTube = tubes[fromIdx];
    const toTube = tubes[toIdx];
    if (!fromTube || !toTube)
        return false;
    if (fromTube.length === 0)
        return false;
    if (toTube.length >= capacity)
        return false;
    if (toTube.length === 0)
        return true;
    return fromTube[fromTube.length - 1] === toTube[toTube.length - 1];
}
function getJellyMoveCount(tubes, fromIdx, toIdx, capacity) {
    if (!canMoveJelly(tubes, fromIdx, toIdx, capacity))
        return 0;
    const fromTube = tubes[fromIdx];
    const toTube = tubes[toIdx];
    const top = fromTube[fromTube.length - 1];
    let contiguous = 0;
    for (let i = fromTube.length - 1; i >= 0; i--) {
        if (fromTube[i] === top)
            contiguous++;
        else
            break;
    }
    return Math.min(contiguous, capacity - toTube.length);
}
function applyJellyMove(state, fromIdx, toIdx) {
    const count = getJellyMoveCount(state.tubes, fromIdx, toIdx, state.capacity);
    if (state.isComplete || count === 0) {
        return {
            state: { ...state, selectedTubeIndex: null, combo: 0 },
            moved: false,
            count: 0,
            tubeCompleted: false,
        };
    }
    const nextTubes = state.tubes.map((t) => [...t]);
    for (let i = 0; i < count; i++) {
        nextTubes[toIdx].push(nextTubes[fromIdx].pop());
    }
    const tubeCompleted = isJellyTubeSolved(nextTubes[toIdx], state.capacity);
    const nextCombo = state.combo + 1;
    const gained = count * 10 * nextCombo + (tubeCompleted ? 50 : 0);
    return {
        moved: true,
        count,
        tubeCompleted,
        state: {
            ...state,
            tubes: nextTubes,
            selectedTubeIndex: null,
            moveHistory: [...state.moveHistory, { from: fromIdx, to: toIdx, count }],
            combo: nextCombo,
            score: state.score + gained,
            isComplete: isJellyBoardSolved(nextTubes, state.capacity),
        },
    };
}
function undoJellyMove(state) {
    if (state.moveHistory.length === 0)
        return state;
    const last = state.moveHistory[state.moveHistory.length - 1];
    const nextTubes = state.tubes.map((t) => [...t]);
    for (let i = 0; i < last.count; i++) {
        const item = nextTubes[last.to].pop();
        if (item)
            nextTubes[last.from].push(item);
    }
    return {
        ...state,
        tubes: nextTubes,
        selectedTubeIndex: null,
        moveHistory: state.moveHistory.slice(0, -1),
        combo: 0,
        isComplete: isJellyBoardSolved(nextTubes, state.capacity),
    };
}
function addExtraJellyTube(state) {
    if (state.extraTubeUsed || state.isComplete)
        return state;
    return {
        ...state,
        tubes: [...state.tubes, []],
        extraTubeUsed: true,
        selectedTubeIndex: null,
    };
}
function getJellyHint(state) {
    if (state.isComplete)
        return null;
    for (let from = 0; from < state.tubes.length; from++) {
        const fromTube = state.tubes[from];
        if (fromTube.length === 0 || isJellyTubeSolved(fromTube, state.capacity))
            continue;
        for (let to = 0; to < state.tubes.length; to++) {
            if (state.tubes[to].length > 0 && canMoveJelly(state.tubes, from, to, state.capacity)) {
                return { from, to };
            }
        }
    }
    for (let from = 0; from < state.tubes.length; from++) {
        const fromTube = state.tubes[from];
        if (fromTube.length === 0)
            continue;
        if (fromTube.every((c) => c === fromTube[0]))
            continue;
        for (let to = 0; to < state.tubes.length; to++) {
            if (state.tubes[to].length === 0 && canMoveJelly(state.tubes, from, to, state.capacity)) {
                return { from, to };
            }
        }
    }
    for (let from = 0; from < state.tubes.length; from++) {
        for (let to = 0; to < state.tubes.length; to++) {
            if (canMoveJelly(state.tubes, from, to, state.capacity)) {
                return { from, to };
            }
        }
    }
    return null;
}
function createRng(seed) {
    let a = seed >>> 0;
    return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
function generateJellyLevel(levelId) {
    const capacity = levelId <= 2 ? 3 : 4;
    const colorCount = levelId === 1
        ? 2
        : levelId <= 3
            ? 3
            : levelId <= 6
                ? 4
                : levelId <= 11
                    ? 5
                    : levelId <= 16
                        ? 6
                        : 7;
    const emptyCount = levelId <= 2 ? 1 : 2;
    const colorsUsed = ALL_JELLIES.slice(0, colorCount);
    const pool = [];
    for (const c of colorsUsed) {
        for (let i = 0; i < capacity; i++)
            pool.push(c);
    }
    const rng = createRng(levelId * 8191 + 2026);
    let tubes = [];
    for (let attempt = 0; attempt < 25; attempt++) {
        const shuffled = [...pool];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        tubes = [];
        for (let t = 0; t < colorCount; t++) {
            tubes.push(shuffled.slice(t * capacity, (t + 1) * capacity));
        }
        for (let e = 0; e < emptyCount; e++) {
            tubes.push([]);
        }
        const anySolved = tubes.some((t) => t.length > 0 && isJellyTubeSolved(t, capacity));
        if (!anySolved)
            break;
    }
    return {
        id: levelId,
        title: levelId <= 2
            ? 'Jelly Warm-Up'
            : levelId <= 6
                ? 'Crystal Splash'
                : levelId <= 12
                    ? 'Prism Cascade'
                    : 'Master Jelly',
        capacity,
        initialTubes: tubes,
    };
}
exports.JELLY_LEVELS = Array.from({ length: 20 }, (_, i) => generateJellyLevel(i + 1));
