"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NUT_LEVELS = exports.NUT_VISUALS = void 0;
exports.createNutGameState = createNutGameState;
exports.isBoltSolved = isBoltSolved;
exports.isNutPuzzleComplete = isNutPuzzleComplete;
exports.canMoveNut = canMoveNut;
exports.getNutMoveCount = getNutMoveCount;
exports.applyNutMove = applyNutMove;
exports.undoNutMove = undoNutMove;
exports.addExtraBolt = addExtraBolt;
exports.getNutHint = getNutHint;
exports.generateNutLevel = generateNutLevel;
exports.NUT_VISUALS = {
    teal: { id: 'teal', color: '#1B8A8F', lipColor: '#126165', symbol: '★' },
    coral: { id: 'coral', color: '#E86A58', lipColor: '#B54738', symbol: '●' },
    gold: { id: 'gold', color: '#E5A922', lipColor: '#B07F12', symbol: '▲' },
    purple: { id: 'purple', color: '#7C5CE0', lipColor: '#563BB0', symbol: '◆' },
    emerald: { id: 'emerald', color: '#279B63', lipColor: '#1A6E45', symbol: '■' },
    sky: { id: 'sky', color: '#2D8CEB', lipColor: '#1B63AD', symbol: '✚' },
    berry: { id: 'berry', color: '#D6457A', lipColor: '#9E2B55', symbol: '♥' },
    orange: { id: 'orange', color: '#EA7A28', lipColor: '#B35512', symbol: '✦' },
};
const ALL_COLORS = [
    'teal',
    'coral',
    'gold',
    'purple',
    'emerald',
    'sky',
    'berry',
    'orange',
];
function createNutGameState(level) {
    return {
        levelId: level.id,
        capacity: level.capacity,
        bolts: level.initialBolts.map((b) => b.map((n) => ({ ...n }))),
        selectedBoltIndex: null,
        moveHistory: [],
        extraBoltUsed: false,
        isComplete: isNutPuzzleComplete(level.initialBolts, level.capacity),
    };
}
function isBoltSolved(bolt, capacity) {
    if (bolt.length === 0)
        return true;
    if (bolt.length !== capacity)
        return false;
    const first = bolt[0].color;
    return bolt.every((n) => !n.hidden && n.color === first);
}
function isNutPuzzleComplete(bolts, capacity) {
    return bolts.every((b) => isBoltSolved(b, capacity));
}
function canMoveNut(bolts, fromIdx, toIdx, capacity) {
    if (fromIdx === toIdx)
        return false;
    const fromBolt = bolts[fromIdx];
    const toBolt = bolts[toIdx];
    if (!fromBolt || !toBolt)
        return false;
    if (fromBolt.length === 0)
        return false;
    if (toBolt.length >= capacity)
        return false;
    if (toBolt.length === 0)
        return true;
    return fromBolt[fromBolt.length - 1].color === toBolt[toBolt.length - 1].color;
}
function getNutMoveCount(bolts, fromIdx, toIdx, capacity) {
    if (!canMoveNut(bolts, fromIdx, toIdx, capacity))
        return 0;
    const fromBolt = bolts[fromIdx];
    const toBolt = bolts[toIdx];
    const topColor = fromBolt[fromBolt.length - 1].color;
    let contiguous = 0;
    for (let i = fromBolt.length - 1; i >= 0; i--) {
        if (!fromBolt[i].hidden && fromBolt[i].color === topColor)
            contiguous++;
        else
            break;
    }
    return Math.min(contiguous, capacity - toBolt.length);
}
function applyNutMove(state, fromIdx, toIdx) {
    const count = getNutMoveCount(state.bolts, fromIdx, toIdx, state.capacity);
    if (state.isComplete || count === 0) {
        return {
            state: { ...state, selectedBoltIndex: null },
            moved: false,
            count: 0,
        };
    }
    const nextBolts = state.bolts.map((b) => b.map((n) => ({ ...n })));
    for (let i = 0; i < count; i++) {
        const nut = nextBolts[fromIdx].pop();
        nextBolts[toIdx].push(nut);
    }
    // Reveal newly exposed top nut if it was hidden
    let revealedIndex = null;
    const fromLen = nextBolts[fromIdx].length;
    if (fromLen > 0 && nextBolts[fromIdx][fromLen - 1].hidden) {
        nextBolts[fromIdx][fromLen - 1].hidden = false;
        revealedIndex = fromLen - 1;
    }
    const nextHistory = [
        ...state.moveHistory,
        { from: fromIdx, to: toIdx, count, revealedIndex },
    ];
    return {
        moved: true,
        count,
        state: {
            ...state,
            bolts: nextBolts,
            selectedBoltIndex: null,
            moveHistory: nextHistory,
            isComplete: isNutPuzzleComplete(nextBolts, state.capacity),
        },
    };
}
function undoNutMove(state) {
    if (state.moveHistory.length === 0)
        return state;
    const last = state.moveHistory[state.moveHistory.length - 1];
    const nextBolts = state.bolts.map((b) => b.map((n) => ({ ...n })));
    if (last.revealedIndex !== null && nextBolts[last.from][last.revealedIndex]) {
        nextBolts[last.from][last.revealedIndex].hidden = true;
    }
    for (let i = 0; i < last.count; i++) {
        const nut = nextBolts[last.to].pop();
        if (nut) {
            nextBolts[last.from].push(nut);
        }
    }
    return {
        ...state,
        bolts: nextBolts,
        selectedBoltIndex: null,
        moveHistory: state.moveHistory.slice(0, -1),
        isComplete: isNutPuzzleComplete(nextBolts, state.capacity),
    };
}
function addExtraBolt(state) {
    if (state.extraBoltUsed || state.isComplete)
        return state;
    return {
        ...state,
        bolts: [...state.bolts, []],
        extraBoltUsed: true,
        selectedBoltIndex: null,
    };
}
function getNutHint(state) {
    if (state.isComplete)
        return null;
    for (let from = 0; from < state.bolts.length; from++) {
        const fromBolt = state.bolts[from];
        if (fromBolt.length === 0 || isBoltSolved(fromBolt, state.capacity))
            continue;
        for (let to = 0; to < state.bolts.length; to++) {
            if (state.bolts[to].length > 0 && canMoveNut(state.bolts, from, to, state.capacity)) {
                return { from, to };
            }
        }
    }
    for (let from = 0; from < state.bolts.length; from++) {
        const fromBolt = state.bolts[from];
        if (fromBolt.length === 0)
            continue;
        const allVisibleSame = fromBolt.every((n) => !n.hidden && n.color === fromBolt[0].color);
        if (allVisibleSame)
            continue;
        for (let to = 0; to < state.bolts.length; to++) {
            if (state.bolts[to].length === 0 && canMoveNut(state.bolts, from, to, state.capacity)) {
                return { from, to };
            }
        }
    }
    for (let from = 0; from < state.bolts.length; from++) {
        for (let to = 0; to < state.bolts.length; to++) {
            if (canMoveNut(state.bolts, from, to, state.capacity)) {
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
function generateNutLevel(levelId) {
    const capacity = levelId <= 2 ? 3 : 4;
    const colorCount = levelId === 1
        ? 2
        : levelId <= 3
            ? 3
            : levelId <= 7
                ? 4
                : levelId <= 14
                    ? 5
                    : levelId <= 21
                        ? 6
                        : levelId <= 26
                            ? 7
                            : 8;
    const emptyCount = levelId <= 2 ? 1 : 2;
    const hasMystery = levelId >= 5 && levelId % 2 === 1;
    const colorsUsed = ALL_COLORS.slice(0, colorCount);
    const pool = [];
    for (const c of colorsUsed) {
        for (let i = 0; i < capacity; i++) {
            pool.push(c);
        }
    }
    const rng = createRng(levelId * 7919 + 4242);
    let bolts = [];
    for (let attempt = 0; attempt < 25; attempt++) {
        const shuffled = [...pool];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        bolts = [];
        for (let b = 0; b < colorCount; b++) {
            const slice = shuffled.slice(b * capacity, (b + 1) * capacity);
            bolts.push(slice.map((color, idx) => ({
                color,
                hidden: hasMystery && idx < slice.length - 1 && idx > 0,
            })));
        }
        for (let e = 0; e < emptyCount; e++) {
            bolts.push([]);
        }
        const anySolved = bolts.some((b) => b.length > 0 && isBoltSolved(b, capacity));
        if (!anySolved)
            break;
    }
    return {
        id: levelId,
        title: hasMystery
            ? 'Mystery Nuts'
            : levelId <= 3
                ? 'Starter Bolts'
                : levelId <= 12
                    ? 'Workshop Sort'
                    : 'Master Mechanic',
        capacity,
        hasMystery,
        initialBolts: bolts,
    };
}
exports.NUT_LEVELS = Array.from({ length: 30 }, (_, i) => generateNutLevel(i + 1));
