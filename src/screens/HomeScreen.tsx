import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { JellyBackdrop } from '../components/JellyBackdrop';
import { PrimaryButton } from '../components/PrimaryButton';
import { TubeView } from '../components/TubeView';
import { SORT_LEVELS } from '../game/sortEngine';
import { SavedProgress } from '../game/types';
import { radii, spacing } from '../theme/spacing';

type Props = {
  progress: SavedProgress;
  onPlayAqua: (levelId: number) => void;
  onOpenSettings: () => void;
};

export const HomeScreen: React.FC<Props> = ({
  progress,
  onPlayAqua,
  onOpenSettings,
}) => {
  const [modalTab, setModalTab] = useState<'levels' | 'stats' | null>(null);

  const completedSet = new Set(progress.completedLevelIds);
  const currentAqua =
    SORT_LEVELS.find((l) => l.id === progress.currentLevelId) ?? SORT_LEVELS[0];
  const coins = 100 + progress.completedLevelIds.length * 25;

  return (
    <View style={styles.root}>
      <JellyBackdrop reducedMotion={progress.settings.reducedMotion} theme="aurora" />

      {/* Top Bar: Settings (Left) + Coins (Right) */}
      <View style={styles.topBar}>
        <PrimaryButton
          label="⚙"
          variant="outline"
          onPress={onOpenSettings}
          accessibilityLabel="Open settings"
          style={styles.gearBtn}
        />

        <Pressable
          onPress={() => setModalTab('stats')}
          style={styles.coinPill}
          accessibilityRole="button"
          accessibilityLabel={`${coins} coins`}
        >
          <Text style={styles.coinIcon}>🪙</Text>
          <Text style={styles.coinText}>{coins}</Text>
        </Pressable>
      </View>

      {/* Central Hero Stage */}
      <View style={styles.centerStage}>
        <Text style={styles.gameTitle}>AQUA SORT</Text>
        <Text style={styles.gameSub}>LIQUID PUZZLE</Text>

        {/* Live Preview Glasses */}
        <View style={styles.previewRow} pointerEvents="none">
          <TubeView
            index={0}
            balls={['teal', 'coral', 'gold']}
            capacity={4}
            isSelected={false}
            pourOffset={null}
            hintRole={null}
            reducedMotion={progress.settings.reducedMotion}
            ballSize={26}
            onPress={() => {}}
          />
          <TubeView
            index={1}
            balls={['purple', 'teal', 'coral', 'teal']}
            capacity={4}
            isSelected={true}
            pourOffset={null}
            hintRole={null}
            reducedMotion={progress.settings.reducedMotion}
            ballSize={26}
            onPress={() => {}}
          />
          <TubeView
            index={2}
            balls={['gold', 'purple', 'gold']}
            capacity={4}
            isSelected={false}
            pourOffset={null}
            hintRole={null}
            reducedMotion={progress.settings.reducedMotion}
            ballSize={26}
            onPress={() => {}}
          />
        </View>

        <Pressable
          onPress={() => setModalTab('levels')}
          style={styles.levelBadge}
          accessibilityRole="button"
          accessibilityLabel="Select level"
        >
          <Text style={styles.levelBadgeText}>{`LEVEL ${currentAqua.id} ▾`}</Text>
        </Pressable>

        <PrimaryButton
          label="▶   PLAY"
          variant="gold"
          onPress={() => onPlayAqua(currentAqua.id)}
          style={styles.playBtn}
          accessibilityLabel="Play current level"
        />
      </View>

      {/* Levels / Stats Modal Sheet */}
      <Modal
        visible={modalTab !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setModalTab(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {modalTab === 'levels' ? 'SELECT LEVEL' : 'YOUR STATS'}
              </Text>
              <PrimaryButton
                label="✕"
                variant="outline"
                onPress={() => setModalTab(null)}
                style={styles.closeBtn}
              />
            </View>

            {modalTab === 'levels' && (
              <ScrollView contentContainerStyle={styles.grid}>
                {SORT_LEVELS.map((lvl) => {
                  const isUnlocked = lvl.id <= progress.unlockedLevelId;
                  const isCompleted = completedSet.has(lvl.id);
                  const isCurrent = lvl.id === currentAqua.id && isUnlocked;

                  return (
                    <Pressable
                      key={lvl.id}
                      disabled={!isUnlocked}
                      onPress={() => {
                        setModalTab(null);
                        onPlayAqua(lvl.id);
                      }}
                      style={({ pressed }) => [
                        styles.levelNode,
                        isCompleted && styles.nodeCompleted,
                        isCurrent && !isCompleted && styles.nodeCurrent,
                        !isUnlocked && styles.nodeLocked,
                        pressed && isUnlocked && styles.nodePressed,
                      ]}
                    >
                      <Text style={[styles.nodeNum, !isUnlocked && styles.nodeLockedText]}>
                        {lvl.id}
                      </Text>
                      <Text style={styles.nodeStatus}>
                        {isCompleted ? '★' : isUnlocked ? '▶' : '🔒'}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            {modalTab === 'stats' && (
              <View style={styles.statsWrap}>
                <Text style={styles.statLine}>
                  Levels Cleared: {progress.completedLevelIds.length} / {SORT_LEVELS.length}
                </Text>
                <Text style={styles.statLine}>Coins Earned: 🪙 {coins}</Text>
                <Text style={styles.statLine}>Current Level: {currentAqua.id}</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#121E4A',
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gearBtn: {
    minWidth: 48,
    paddingHorizontal: spacing.md,
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.round,
    borderWidth: 1.5,
    borderColor: '#FFE66D',
  },
  coinIcon: {
    fontSize: 16,
  },
  coinText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFE66D',
  },
  centerStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  gameTitle: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.8,
  },
  gameSub: {
    fontSize: 12,
    fontWeight: '800',
    color: '#72EFDD',
    letterSpacing: 2.2,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginVertical: spacing.sm,
  },
  levelBadge: {
    minHeight: 44,
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    paddingHorizontal: spacing.lg,
    paddingVertical: 6,
    borderRadius: radii.round,
    borderWidth: 1.5,
    borderColor: 'rgba(114, 239, 221, 0.5)',
  },
  levelBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  playBtn: {
    width: '82%',
    maxWidth: 320,
    minHeight: 58,
    marginTop: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(8, 12, 30, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '78%',
    backgroundColor: '#16204A',
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: 'rgba(114, 239, 221, 0.5)',
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  closeBtn: {
    minWidth: 44,
    paddingHorizontal: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  levelNode: {
    width: '18%',
    minWidth: 52,
    minHeight: 58,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(14, 165, 233, 0.35)',
    borderWidth: 1.5,
    borderBottomWidth: 4,
    borderColor: '#72EFDD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCompleted: {
    backgroundColor: 'rgba(34, 197, 94, 0.6)',
    borderColor: '#86EFAC',
  },
  nodeCurrent: {
    backgroundColor: 'rgba(244, 63, 94, 0.78)',
    borderColor: '#FDA4AF',
  },
  nodeLocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderBottomWidth: 2,
    opacity: 0.55,
  },
  nodePressed: {
    transform: [{ translateY: 1 }],
  },
  nodeNum: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  nodeStatus: {
    fontSize: 11,
    color: '#FFE66D',
  },
  nodeLockedText: {
    color: 'rgba(255, 255, 255, 0.55)',
  },
  statsWrap: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  statLine: {
    fontSize: 15,
    fontWeight: '700',
    color: '#E2E8F0',
  },
});
