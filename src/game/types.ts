export type ChapterId = 'desk' | 'kitchen' | 'bedroom' | 'travel' | 'garden';

export type ObjectPattern = 'solid' | 'striped' | 'dotted' | 'star' | 'checkered';

export type PuzzleObject = {
  id: string;
  assetKey: string;
  category: string;
  label: string;
  color?: string;
  pattern?: ObjectPattern;
  size?: 'sm' | 'md' | 'lg';
  /** Normalized 0..1 coordinates on the puzzle board */
  startPosition: { x: number; y: number };
};

export type TargetSlot = {
  id: string;
  label: string;
  accepts: string[];
  /** Normalized 0..1 coordinates on the puzzle board */
  position: { x: number; y: number };
  /** Maximum items this target can hold. Defaults to 1 for tidy, or unlimited if omitted in sort? Explicit is safest; defaults to 1 in tidy and objects.length in sort if omitted. */
  capacity?: number;
  iconKey?: string;
  accentColor?: string;
  pattern?: ObjectPattern;
};

export type LevelDefinition = {
  id: number;
  chapterId: ChapterId;
  title: string;
  objective: string;
  mode: 'sort' | 'tidy';
  objects: PuzzleObject[];
  targets: TargetSlot[];
  hint?: { objectId: string; targetId: string };
};

export type MoveRecord = {
  objectId: string;
  targetId: string;
};

export type UserSettings = {
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  reducedMotion: boolean;
};

export type GameState = {
  currentLevelId: number;
  placedObjectIds: string[];
  /** Map from objectId -> targetId for placed objects */
  placements: Record<string, string>;
  moveHistory: MoveRecord[];
  isLevelComplete: boolean;
  selectedObjectId: string | null;
  settings: UserSettings;
};

export type SavedProgress = {
  unlockedLevelId: number;
  completedLevelIds: number[];
  currentLevelId: number;
  settings: UserSettings;
};
