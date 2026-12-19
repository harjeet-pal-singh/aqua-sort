import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { soundManager } from '../audio/soundManager';
import { JellyBackdrop } from '../components/JellyBackdrop';
import { PrimaryButton } from '../components/PrimaryButton';
import { TubeView } from '../components/TubeView';
import {
  addExtraSortTube,
  applyPour,
  BALL_VISUALS,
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

type TubeLayout = { x: number; y: number; width: number; height: number };

export const LevelScreen: React.FC<Props> = ({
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
  const [pourAnim, setPourAnim] = useState<{
    from: number;
    to: number;
    color: string;
    dx: number;
    dy: number;
    dir: 1 | -1;
  } | null>(null);
  const [justReceivedIdx, setJustReceivedIdx] = useState<number | null>(null);

  const tubeLayoutsRef = useRef<Record<number, TubeLayout>>({});
  const dropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setGameState(createSortGameState(level));
    setActiveHint(null);
    setFeedback(null);
    setPourAnim(null);
    setJustReceivedIdx(null);
    tubeLayoutsRef.current = {};
  }, [level.id]);

  const handleMeasureTube = useCallback((idx: number, layout: TubeLayout) => {
    tubeLayoutsRef.current[idx] = layout;
  }, []);

  const handleTubePress = (tubeIdx: number) => {
    if (gameState.isComplete || pourAnim) return;
    setFeedback(null);

    const selected = gameState.selectedTubeIndex;

    if (selected === null) {
      if (gameState.tubes[tubeIdx].length === 0) {
        setFeedback('Pick a glass with liquid first!');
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

    const fromTube = gameState.tubes[selected];
    const topColorId = fromTube[fromTube.length - 1];
    const result = applyPour(gameState, selected, tubeIdx);

    if (result.moved) {
      soundManager.playSnap();
      setActiveHint(null);

      const fromL = tubeLayoutsRef.current[selected];
      const toL = tubeLayoutsRef.current[tubeIdx];

      if (!settings.reducedMotion && topColorId && fromL && toL) {
        const dir: 1 | -1 = toL.x >= fromL.x ? 1 : -1;
        const dx = toL.x - fromL.x - dir * 32;
        const dy = toL.y - fromL.y - 44;

        dropAnim.setValue(0);
        Animated.timing(dropAnim, {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }).start();

        setPourAnim({
          from: selected,
          to: tubeIdx,
          color: BALL_VISUALS[topColorId].color,
          dx,
          dy,
          dir,
        });

        setTimeout(() => {
          setPourAnim(null);
          setJustReceivedIdx(tubeIdx);
          setGameState(result.state);
          setTimeout(() => setJustReceivedIdx(null), 260);

          if (result.state.isComplete) {
            soundManager.playComplete();
            setTimeout(() => onComplete(level, result.state.moveHistory.length), 300);
          }
        }, 320);
      } else {
        setGameState(result.state);
        if (result.state.isComplete) {
          soundManager.playComplete();
          setTimeout(() => onComplete(level, result.state.moveHistory.length), 80);
        }
      }
    } else {
      soundManager.playInvalid();
      setFeedback('Match the top color or pour into an empty glass!');
      setGameState(result.state);
    }
  };

  const handleUndo = () => {
    if (pourAnim) return;
    soundManager.playUndo();
    setActiveHint(null);
    setFeedback(null);
    setGameState((prev) => undoSortMove(prev));
  };

  const handleRestart = () => {
    if (pourAnim) return;
    soundManager.playButton();
    setActiveHint(null);
    setFeedback('Glasses reset!');
    setGameState(createSortGameState(level));
  };

  const handleHint = () => {
    if (pourAnim) return;
    soundManager.playButton();
    const hint = getSortHint(gameState);
    if (hint) {
      setActiveHint(hint);
      setFeedback(`Hint: Pour Glass ${hint.from + 1} → Glass ${hint.to + 1}`);
    } else {
      setFeedback('No moves left — try +1 Glass, Undo, or Restart!');
    }
  };

  const handleExtraGlass = () => {
    if (gameState.extraTubeUsed || gameState.isComplete || pourAnim) return;
    soundManager.playSnap();
    setFeedback('Added +1 Empty Glass!');
    setGameState((prev) => addExtraSortTube(prev));
  };

  const solvedCount = gameState.tubes.filter(
    (t) => t.length > 0 && isTubeSolved(t, gameState.capacity)
  ).length;
  const totalColorTubes =
    gameState.tubes.reduce((acc, t) => acc + t.length, 0) / gameState.capacity;

  const tubeCount = gameState.tubes.length;
  const maxPerRow = tubeCount <= 5 ? tubeCount : Math.ceil(tubeCount / 2);
  // Clamp ballSize cleanly so up to 5 glasses fit in 1 row even on 320-360dp phones
  const availableRowWidth = Math.min(width, 520) - 36;
  const ballSize = Math.max(
    24,
    Math.min(42, Math.floor((availableRowWidth - maxPerRow * 10) / maxPerRow) - 16)
  );

  const toLayout = pourAnim ? tubeLayoutsRef.current[pourAnim.to] : null;
  const dropletY = dropAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-24, 34],
  });
  const dropletOpacity = dropAnim.interpolate({
    inputRange: [0, 0.2, 0.85, 1],
    outputRange: [0, 1, 1, 0],
  });

  return (
    <View style={styles.container}>
      <JellyBackdrop reducedMotion={settings.reducedMotion} />

      {/* Top HUD */}
      <View style={styles.header}>
        <PrimaryButton label="←" variant="outline" onPress={onBackHome} accessibilityLabel="Back to map" style={styles.iconBtn} />
        <View style={styles.levelBanner}>
          <Text style={styles.levelEyebrow}>LEVEL {level.id} / 50</Text>
          <Text style={styles.levelTitle}>{level.title}</Text>
        </View>
        <PrimaryButton label="⚙" variant="outline" onPress={onOpenSettings} accessibilityLabel="Options" style={styles.iconBtn} />
      </View>

      {/* Progress Pills */}
      <View style={styles.statsRow}>
        <View style={styles.hudPill}>
          <Text style={styles.statText}>
            ✨ {solvedCount}/{totalColorTubes} Sorted
          </Text>
        </View>
        <View style={styles.hudPill}>
          <Text style={styles.statText}>Moves: {gameState.moveHistory.length}</Text>
        </View>
      </View>

      {/* Feedback Pill */}
      <View style={styles.feedbackSlot}>
        {feedback ? (
          <View style={styles.feedbackPill}>
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        ) : (
          <Text style={styles.caption}>
            Tap a glass to pour, then tap a matching or empty glass
          </Text>
        )}
      </View>

      {/* Glowing Glasses Arena */}
      <View style={styles.arena}>
        <View style={styles.tubesWrap}>
          {gameState.tubes.map((balls, idx) => (
            <TubeView
              key={idx}
              index={idx}
              balls={balls}
              capacity={gameState.capacity}
              isSelected={gameState.selectedTubeIndex === idx}
              pourOffset={
                pourAnim?.from === idx
                  ? { dx: pourAnim.dx, dy: pourAnim.dy, dir: pourAnim.dir }
                  : null
              }
              justReceived={justReceivedIdx === idx}
              hintRole={
                activeHint?.from === idx
                  ? 'from'
                  : activeHint?.to === idx
                  ? 'to'
                  : null
              }
              reducedMotion={settings.reducedMotion}
              ballSize={ballSize}
              onLayoutMeasure={handleMeasureTube}
              onPress={handleTubePress}
            />
          ))}

          {/* Animated Falling Liquid Droplets into Target Glass */}
          {pourAnim && toLayout && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.dropletsWrap,
                {
                  left: toLayout.x + toLayout.width / 2 - 7,
                  top: toLayout.y + 18,
                  opacity: dropletOpacity,
                  transform: [{ translateY: dropletY }],
                },
              ]}
            >
              <View style={[styles.droplet, { backgroundColor: pourAnim.color }]} />
              <View style={[styles.dropletSmall, { backgroundColor: pourAnim.color }]} />
            </Animated.View>
          )}
        </View>
      </View>

      {/* Bottom Controls */}
      <View style={styles.controls}>
        <PrimaryButton
          label="↩ Undo"
          variant="outline"
          disabled={gameState.moveHistory.length === 0 || Boolean(pourAnim)}
          onPress={handleUndo}
          style={styles.controlBtn}
        />
        <PrimaryButton
          label={gameState.extraTubeUsed ? '+1 Used' : '+1 Glass'}
          variant="primary"
          disabled={gameState.extraTubeUsed || gameState.isComplete || Boolean(pourAnim)}
          onPress={handleExtraGlass}
          style={styles.controlBtn}
        />
        <PrimaryButton
          label="💡 Hint"
          variant="gold"
          disabled={gameState.isComplete || Boolean(pourAnim)}
          onPress={handleHint}
          style={styles.controlBtn}
        />
        <PrimaryButton
          label="↻"
          variant="secondary"
          disabled={Boolean(pourAnim)}
          onPress={handleRestart}
          accessibilityLabel="Restart level"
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
    position: 'relative',
  },
  dropletsWrap: {
    position: 'absolute',
    alignItems: 'center',
    gap: 4,
    zIndex: 25,
  },
  droplet: {
    width: 12,
    height: 18,
    borderRadius: 6,
  },
  dropletSmall: {
    width: 8,
    height: 12,
    borderRadius: 4,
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
