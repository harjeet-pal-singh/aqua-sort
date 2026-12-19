import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { soundManager } from '../audio/soundManager';
import { BubbleTubeView } from '../components/BubbleTubeView';
import { JellyBackdrop } from '../components/JellyBackdrop';
import { PrimaryButton } from '../components/PrimaryButton';
import {
  addExtraSortTube,
  applyPour,
  createSortGameState,
  getSortHint,
  isTubeSolved,
  SortGameState,
  SortLevelConfig,
  SortMove,
  undoSortMove,
} from '../game/sortEngine';
import { UserSettings } from '../game/types';
import { radii, spacing } from '../theme/spacing';

type Props = {
  level: SortLevelConfig;
  settings: UserSettings;
  onComplete: (level: SortLevelConfig, movesCount: number) => void;
  onBackHome: () => void;
  onOpenSettings: () => void;
};

export const BubbleLevelScreen: React.FC<Props> = ({
  level,
  settings,
  onComplete,
  onBackHome,
  onOpenSettings,
}) => {
  const { width } = useWindowDimensions();
  const [gameState, setGameState] = useState<SortGameState>(() =>
    createSortGameState(level)
  );
  const [activeHint, setActiveHint] = useState<SortMove | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setGameState(createSortGameState(level));
    setActiveHint(null);
    setFeedback(null);
  }, [level.id]);

  const handleTubePress = (tubeIdx: number) => {
    if (gameState.isComplete) return;
    setFeedback(null);

    const selected = gameState.selectedTubeIndex;
    if (selected === null) {
      if (gameState.tubes[tubeIdx].length === 0) {
        setFeedback('Pick a tube with bubbles first!');
        return;
      }
      soundManager.playPickup();
      setGameState((prev) => ({ ...prev, selectedTubeIndex: tubeIdx }));
      return;
    }

    if (selected === tubeIdx) {
      soundManager.playButton();
      setGameState((prev) => ({ ...prev, selectedTubeIndex: null }));
      return;
    }

    const result = applyPour(gameState, selected, tubeIdx);
    if (result.moved) {
      soundManager.playSnap();
      setActiveHint(null);
      setGameState(result.state);
      if (result.state.isComplete) {
        soundManager.playComplete();
        const delay = settings.reducedMotion ? 80 : 300;
        setTimeout(() => onComplete(level, result.state.moveHistory.length), delay);
      }
    } else {
      soundManager.playInvalid();
      setFeedback('Match the top bubble color or use an empty tube!');
      setGameState(result.state);
    }
  };

  const solvedCount = gameState.tubes.filter(
    (t) => t.length > 0 && isTubeSolved(t, gameState.capacity)
  ).length;
  const totalColorTubes =
    gameState.tubes.reduce((acc, t) => acc + t.length, 0) / gameState.capacity;

  const tubeCount = gameState.tubes.length;
  const maxPerRow = tubeCount <= 5 ? tubeCount : Math.ceil(tubeCount / 2);
  const ballSize = Math.max(
    32,
    Math.min(46, Math.floor((Math.min(width, 520) - 64) / maxPerRow) - 18)
  );

  return (
    <View style={styles.container}>
      <JellyBackdrop reducedMotion={settings.reducedMotion} />

      <View style={styles.header}>
        <PrimaryButton label="←" variant="outline" onPress={onBackHome} style={styles.iconBtn} />
        <View style={styles.levelBanner}>
          <Text style={styles.levelEyebrow}>BUBBLE SORT · LVL {level.id}</Text>
          <Text style={styles.levelTitle}>{level.title}</Text>
        </View>
        <PrimaryButton label="⚙" variant="outline" onPress={onOpenSettings} style={styles.iconBtn} />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.hudPill}>
          <Text style={styles.statText}>
            🫧 {solvedCount}/{totalColorTubes} Sorted
          </Text>
        </View>
        <View style={styles.hudPill}>
          <Text style={styles.statText}>Moves: {gameState.moveHistory.length}</Text>
        </View>
      </View>

      <View style={styles.feedbackSlot}>
        {feedback ? (
          <View style={styles.feedbackPill}>
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        ) : (
          <Text style={styles.caption}>Tap a tube to pick up, then tap a matching or empty tube</Text>
        )}
      </View>

      <View style={styles.arena}>
        <View style={styles.tubesWrap}>
          {gameState.tubes.map((balls, idx) => (
            <BubbleTubeView
              key={idx}
              index={idx}
              balls={balls}
              capacity={gameState.capacity}
              isSelected={gameState.selectedTubeIndex === idx}
              hintRole={activeHint?.from === idx ? 'from' : activeHint?.to === idx ? 'to' : null}
              reducedMotion={settings.reducedMotion}
              ballSize={ballSize}
              onPress={handleTubePress}
            />
          ))}
        </View>
      </View>

      <View style={styles.controls}>
        <PrimaryButton
          label="↩ Undo"
          variant="outline"
          disabled={gameState.moveHistory.length === 0}
          onPress={() => {
            soundManager.playUndo();
            setActiveHint(null);
            setFeedback(null);
            setGameState((p) => undoSortMove(p));
          }}
          style={styles.controlBtn}
        />
        <PrimaryButton
          label={gameState.extraTubeUsed ? '+1 Used' : '+1 Tube'}
          variant="primary"
          disabled={gameState.extraTubeUsed || gameState.isComplete}
          onPress={() => {
            soundManager.playSnap();
            setFeedback('Added +1 Empty Tube!');
            setGameState((p) => addExtraSortTube(p));
          }}
          style={styles.controlBtn}
        />
        <PrimaryButton
          label="💡 Hint"
          variant="gold"
          disabled={gameState.isComplete}
          onPress={() => {
            soundManager.playButton();
            const hint = getSortHint(gameState);
            if (hint) {
              setActiveHint(hint);
              setFeedback(`Hint: Tube ${hint.from + 1} → Tube ${hint.to + 1}`);
            }
          }}
          style={styles.controlBtn}
        />
        <PrimaryButton
          label="↻"
          variant="secondary"
          onPress={() => {
            soundManager.playButton();
            setActiveHint(null);
            setFeedback('Bubbles reset!');
            setGameState(createSortGameState(level));
          }}
          style={styles.restartBtn}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121E4A',
    padding: spacing.md,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  iconBtn: {
    minWidth: 48,
    paddingHorizontal: spacing.md,
  },
  levelBanner: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(114, 239, 221, 0.45)',
  },
  levelEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: '#72EFDD',
    letterSpacing: 1,
  },
  levelTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  hudPill: {
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.round,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  statText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  feedbackSlot: {
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackPill: {
    backgroundColor: '#FFE66D',
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.round,
  },
  feedbackText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1D2B64',
  },
  caption: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.72)',
    textAlign: 'center',
  },
  arena: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  tubesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'flex-end',
    gap: spacing.sm,
    maxWidth: 520,
  },
  controls: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  controlBtn: {
    flex: 1,
    paddingHorizontal: spacing.xs,
  },
  restartBtn: {
    minWidth: 50,
    paddingHorizontal: spacing.sm,
  },
});
