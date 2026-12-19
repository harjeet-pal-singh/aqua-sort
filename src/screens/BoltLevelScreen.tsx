import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { soundManager } from '../audio/soundManager';
import { BoltView } from '../components/BoltView';
import { JellyBackdrop } from '../components/JellyBackdrop';
import { PrimaryButton } from '../components/PrimaryButton';
import {
  addExtraBolt,
  applyNutMove,
  createNutGameState,
  getNutHint,
  isBoltSolved,
  NutGameState,
  NutLevelConfig,
  undoNutMove,
} from '../game/nutSortEngine';
import { UserSettings } from '../game/types';
import { radii, spacing } from '../theme/spacing';

type Props = {
  level: NutLevelConfig;
  settings: UserSettings;
  onComplete: (level: NutLevelConfig, movesCount: number) => void;
  onBackHome: () => void;
  onOpenSettings: () => void;
};

export const BoltLevelScreen: React.FC<Props> = ({
  level,
  settings,
  onComplete,
  onBackHome,
  onOpenSettings,
}) => {
  const { width } = useWindowDimensions();
  const [gameState, setGameState] = useState<NutGameState>(() =>
    createNutGameState(level)
  );
  const [activeHint, setActiveHint] = useState<{ from: number; to: number } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setGameState(createNutGameState(level));
    setActiveHint(null);
    setFeedback(null);
  }, [level.id]);

  const handleBoltPress = (boltIdx: number) => {
    if (gameState.isComplete) return;
    setFeedback(null);

    const selected = gameState.selectedBoltIndex;
    if (selected === null) {
      if (gameState.bolts[boltIdx].length === 0) {
        setFeedback('Pick a bolt with nuts first!');
        return;
      }
      soundManager.playPickup();
      setGameState((prev) => ({ ...prev, selectedBoltIndex: boltIdx }));
      return;
    }

    if (selected === boltIdx) {
      soundManager.playButton();
      setGameState((prev) => ({ ...prev, selectedBoltIndex: null }));
      return;
    }

    const result = applyNutMove(gameState, selected, boltIdx);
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
      setFeedback('Match the top nut color or use an empty bolt!');
      setGameState(result.state);
    }
  };

  const solvedCount = gameState.bolts.filter(
    (b) => b.length > 0 && isBoltSolved(b, gameState.capacity)
  ).length;
  const totalColorBolts =
    gameState.bolts.reduce((acc, b) => acc + b.length, 0) / gameState.capacity;

  const boltCount = gameState.bolts.length;
  const maxPerRow = boltCount <= 5 ? boltCount : Math.ceil(boltCount / 2);
  const nutWidth = Math.max(
    48,
    Math.min(70, Math.floor((Math.min(width, 520) - 56) / maxPerRow) - 14)
  );

  return (
    <View style={styles.container}>
      <JellyBackdrop reducedMotion={settings.reducedMotion} />

      <View style={styles.header}>
        <PrimaryButton label="←" variant="outline" onPress={onBackHome} style={styles.iconBtn} />
        <View style={styles.levelBanner}>
          <Text style={styles.levelEyebrow}>
            BOLT SORT · LVL {level.id} {level.hasMystery ? '· ? MYSTERY' : ''}
          </Text>
          <Text style={styles.levelTitle}>{level.title}</Text>
        </View>
        <PrimaryButton label="⚙" variant="outline" onPress={onOpenSettings} style={styles.iconBtn} />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.hudPill}>
          <Text style={styles.statText}>
            🔩 {solvedCount}/{totalColorBolts} Sorted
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
          <Text style={styles.caption}>Tap a bolt to lift, then tap a matching or empty bolt</Text>
        )}
      </View>

      <View style={styles.arena}>
        <View style={styles.boltsWrap}>
          {gameState.bolts.map((nuts, idx) => (
            <BoltView
              key={idx}
              index={idx}
              nuts={nuts}
              capacity={gameState.capacity}
              isSelected={gameState.selectedBoltIndex === idx}
              hintRole={activeHint?.from === idx ? 'from' : activeHint?.to === idx ? 'to' : null}
              reducedMotion={settings.reducedMotion}
              nutWidth={nutWidth}
              onPress={handleBoltPress}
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
            setGameState((p) => undoNutMove(p));
          }}
          style={styles.controlBtn}
        />
        <PrimaryButton
          label={gameState.extraBoltUsed ? '+1 Used' : '+1 Bolt'}
          variant="primary"
          disabled={gameState.extraBoltUsed || gameState.isComplete}
          onPress={() => {
            soundManager.playSnap();
            setFeedback('Added +1 Extra Bolt!');
            setGameState((p) => addExtraBolt(p));
          }}
          style={styles.controlBtn}
        />
        <PrimaryButton
          label="💡 Hint"
          variant="gold"
          disabled={gameState.isComplete}
          onPress={() => {
            soundManager.playButton();
            const hint = getNutHint(gameState);
            if (hint) {
              setActiveHint(hint);
              setFeedback(`Hint: Bolt ${hint.from + 1} → Bolt ${hint.to + 1}`);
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
            setFeedback('Bolts reset!');
            setGameState(createNutGameState(level));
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
  boltsWrap: {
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
