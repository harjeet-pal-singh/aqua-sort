export type BallColorId =
  | 'teal'
  | 'coral'
  | 'gold'
  | 'purple'
  | 'emerald'
  | 'sky'
  | 'berry'
  | 'orange';

export type BallVisual = {
  id: BallColorId;
  topColor: string;
  color: string;
  deepColor: string;
  symbol: string;
  label: string;
};

export const BALL_VISUALS: Record<BallColorId, BallVisual> = {
  teal: {
    id: 'teal',
    topColor: '#5EEAD4',
    color: '#14B8A6',
    deepColor: '#0F766E',
    symbol: '★',
    label: 'Teal',
  },
  coral: {
    id: 'coral',
    topColor: '#FDA4AF',
    color: '#F43F5E',
    deepColor: '#BE123C',
    symbol: '●',
    label: 'Coral',
  },
  gold: {
    id: 'gold',
    topColor: '#FDE047',
    color: '#F59E0B',
    deepColor: '#B45309',
    symbol: '▲',
    label: 'Gold',
  },
  purple: {
    id: 'purple',
    topColor: '#D8B4FE',
    color: '#9333EA',
    deepColor: '#6B21A8',
    symbol: '◆',
    label: 'Purple',
  },
  emerald: {
    id: 'emerald',
    topColor: '#86EFAC',
    color: '#22C55E',
    deepColor: '#15803D',
    symbol: '■',
    label: 'Green',
  },
  sky: {
    id: 'sky',
    topColor: '#7DD3FC',
    color: '#0EA5E9',
    deepColor: '#0369A1',
    symbol: '✚',
    label: 'Blue',
  },
  berry: {
    id: 'berry',
    topColor: '#F9A8D4',
    color: '#EC4899',
    deepColor: '#9D174D',
    symbol: '♥',
    label: 'Berry',
  },
  orange: {
    id: 'orange',
    topColor: '#FDBA74',
    color: '#F97316',
    deepColor: '#C2410C',
    symbol: '✦',
    label: 'Orange',
  },
};

const ALL_COLORS: BallColorId[] = [
  'teal',
  'coral',
  'gold',
  'purple',
  'emerald',
  'sky',
  'berry',
  'orange',
];

export type SortMove = {
  from: number;
  to: number;
  count: number;
};

export type SortLevelConfig = {
  id: number;
  title: string;
  capacity: number;
  initialTubes: BallColorId[][];
};

export type SortGameState = {
  levelId: number;
  capacity: number;
  tubes: BallColorId[][];
  selectedTubeIndex: number | null;
  moveHistory: SortMove[];
  extraTubeUsed: boolean;
  isComplete: boolean;
};

export function createSortGameState(level: SortLevelConfig): SortGameState {
  return {
    levelId: level.id,
    capacity: level.capacity,
    tubes: level.initialTubes.map((t) => [...t]),
    selectedTubeIndex: null,
    moveHistory: [],
    extraTubeUsed: false,
    isComplete: isPuzzleComplete(level.initialTubes, level.capacity),
  };
}

export function isTubeSolved(tube: BallColorId[], capacity: number): boolean {
  if (tube.length === 0) return true;
  if (tube.length !== capacity) return false;
  const first = tube[0];
  return tube.every((c) => c === first);
}

export function isPuzzleComplete(tubes: BallColorId[][], capacity: number): boolean {
  return tubes.every((t) => isTubeSolved(t, capacity));
}

export function canPour(
  tubes: BallColorId[][],
  fromIdx: number,
  toIdx: number,
  capacity: number
): boolean {
  if (fromIdx === toIdx) return false;
  const fromTube = tubes[fromIdx];
  const toTube = tubes[toIdx];
  if (!fromTube || !toTube) return false;
  if (fromTube.length === 0) return false;
  if (toTube.length >= capacity) return false;
  if (toTube.length === 0) return true;
  return fromTube[fromTube.length - 1] === toTube[toTube.length - 1];
}

export function getPourCount(
  tubes: BallColorId[][],
  fromIdx: number,
  toIdx: number,
  capacity: number
): number {
  if (!canPour(tubes, fromIdx, toIdx, capacity)) return 0;
  const fromTube = tubes[fromIdx];
  const toTube = tubes[toIdx];
  const topColor = fromTube[fromTube.length - 1];

  let contiguous = 0;
  for (let i = fromTube.length - 1; i >= 0; i--) {
    if (fromTube[i] === topColor) contiguous++;
    else break;
  }
  return Math.min(contiguous, capacity - toTube.length);
}

export function applyPour(
  state: SortGameState,
  fromIdx: number,
  toIdx: number
): { state: SortGameState; moved: boolean; pouredCount: number } {
  const count = getPourCount(state.tubes, fromIdx, toIdx, state.capacity);
  if (state.isComplete || count === 0) {
    return {
      state: { ...state, selectedTubeIndex: null },
      moved: false,
      pouredCount: 0,
    };
  }

  const nextTubes = state.tubes.map((t) => [...t]);
  for (let i = 0; i < count; i++) {
    nextTubes[toIdx].push(nextTubes[fromIdx].pop()!);
  }

  return {
    moved: true,
    pouredCount: count,
    state: {
      ...state,
      tubes: nextTubes,
      selectedTubeIndex: null,
      moveHistory: [...state.moveHistory, { from: fromIdx, to: toIdx, count }],
      isComplete: isPuzzleComplete(nextTubes, state.capacity),
    },
  };
}

export function undoSortMove(state: SortGameState): SortGameState {
  if (state.moveHistory.length === 0) return state;

  const last = state.moveHistory[state.moveHistory.length - 1];
  const nextTubes = state.tubes.map((t) => [...t]);
  for (let i = 0; i < last.count; i++) {
    const layer = nextTubes[last.to].pop();
    if (layer) nextTubes[last.from].push(layer);
  }

  return {
    ...state,
    tubes: nextTubes,
    selectedTubeIndex: null,
    moveHistory: state.moveHistory.slice(0, -1),
    isComplete: isPuzzleComplete(nextTubes, state.capacity),
  };
}

export function addExtraSortTube(state: SortGameState): SortGameState {
  if (state.extraTubeUsed || state.isComplete) return state;
  return {
    ...state,
    tubes: [...state.tubes, []],
    extraTubeUsed: true,
    selectedTubeIndex: null,
  };
}

export function getSortHint(state: SortGameState): SortMove | null {
  if (state.isComplete) return null;

  for (let from = 0; from < state.tubes.length; from++) {
    const fromTube = state.tubes[from];
    if (fromTube.length === 0 || isTubeSolved(fromTube, state.capacity)) continue;
    for (let to = 0; to < state.tubes.length; to++) {
      if (state.tubes[to].length > 0) {
        const count = getPourCount(state.tubes, from, to, state.capacity);
        if (count > 0) return { from, to, count };
      }
    }
  }

  for (let from = 0; from < state.tubes.length; from++) {
    const fromTube = state.tubes[from];
    if (fromTube.length === 0) continue;
    if (fromTube.every((c) => c === fromTube[0])) continue;
    for (let to = 0; to < state.tubes.length; to++) {
      if (state.tubes[to].length === 0) {
        const count = getPourCount(state.tubes, from, to, state.capacity);
        if (count > 0) return { from, to, count };
      }
    }
  }

  for (let from = 0; from < state.tubes.length; from++) {
    for (let to = 0; to < state.tubes.length; to++) {
      const count = getPourCount(state.tubes, from, to, state.capacity);
      if (count > 0) return { from, to, count };
    }
  }

  return null;
}

function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateSortLevel(levelId: number): SortLevelConfig {
  const capacity = levelId <= 2 ? 3 : 4;
  const colorCount =
    levelId <= 2
      ? 3
      : levelId <= 6
      ? 4
      : levelId <= 14
      ? 5
      : levelId <= 28
      ? 6
      : levelId <= 40
      ? 7
      : 8;
  const emptyCount = 2;

  const colorsUsed = ALL_COLORS.slice(0, colorCount);
  const pool: BallColorId[] = [];
  for (const c of colorsUsed) {
    for (let i = 0; i < capacity; i++) pool.push(c);
  }

  const rng = createRng(levelId * 9973 + 2026);
  let tubes: BallColorId[][] = [];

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

    const anySolved = tubes.some((t) => t.length > 0 && isTubeSolved(t, capacity));
    if (!anySolved) break;
  }

  return {
    id: levelId,
    title:
      levelId <= 4
        ? 'Crystal Warm-Up'
        : levelId <= 15
        ? 'Prism Splash'
        : levelId <= 30
        ? 'Liquid Cascade'
        : 'Master Alchemy',
    capacity,
    initialTubes: tubes,
  };
}

export const SORT_LEVELS: SortLevelConfig[] = Array.from({ length: 50 }, (_, i) =>
  generateSortLevel(i + 1)
);
