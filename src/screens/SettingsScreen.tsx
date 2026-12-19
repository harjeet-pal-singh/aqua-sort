import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { soundManager } from '../audio/soundManager';
import { GameBackdrop } from '../components/GameBackdrop';
import { PrimaryButton } from '../components/PrimaryButton';
import { UserSettings } from '../game/types';
import { colors } from '../theme/colors';
import { radii, spacing } from '../theme/spacing';

type Props = {
  settings: UserSettings;
  onUpdateSettings: (next: UserSettings) => void;
  onResetProgress: () => void;
  onBack: () => void;
};

export const SettingsScreen: React.FC<Props> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onBack,
}) => {
  const toggle = (key: keyof UserSettings) => {
    const next = { ...settings, [key]: !settings[key] };
    onUpdateSettings(next);
    soundManager.updateSettings(next);
    soundManager.playButton();
  };

  const handleReset = () => {
    soundManager.playButton();
    Alert.alert(
      'Reset Progress?',
      'This will clear your completed levels and lock levels after Level 1.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: onResetProgress },
      ]
    );
  };

  return (
    <View style={styles.root}>
      <GameBackdrop reducedMotion={settings.reducedMotion} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <PrimaryButton label="← Back" variant="outline" onPress={onBack} />
          <View style={styles.titlePill}>
            <Text style={styles.titleText}>⚙ OPTIONS</Text>
          </View>
          <View style={styles.spacer} />
        </View>

        <View style={styles.card}>
          <OptionTile
            icon="🔊"
            title="Sound Effects"
            subtitle="Play chimes when sorting & snapping"
            value={settings.soundEnabled}
            onToggle={() => toggle('soundEnabled')}
          />
          <OptionTile
            icon="🎵"
            title="Music"
            subtitle="Workshop ambiance"
            value={settings.musicEnabled}
            onToggle={() => toggle('musicEnabled')}
          />
          <OptionTile
            icon="📳"
            title="Haptics"
            subtitle="Tactile vibration on Android devices"
            value={settings.hapticsEnabled}
            onToggle={() => toggle('hapticsEnabled')}
          />
          <OptionTile
            icon="🐢"
            title="Reduced Motion"
            subtitle="Gentle instant snaps without bounce"
            value={settings.reducedMotion}
            onToggle={() => toggle('reducedMotion')}
          />
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoBadgeText}>100% OFFLINE · NO ADS · LOCAL SAVE</Text>
          <Text style={styles.muted}>
            Your stars, workshop rank, and options stay safely on this device.
          </Text>
        </View>

        <PrimaryButton
          label="↻ Reset All Progress"
          variant="secondary"
          onPress={handleReset}
          accessibilityLabel="Reset all saved level progress"
        />
      </ScrollView>
    </View>
  );
};

type OptionProps = {
  icon: string;
  title: string;
  subtitle: string;
  value: boolean;
  onToggle: () => void;
};

const OptionTile: React.FC<OptionProps> = ({ icon, title, subtitle, value, onToggle }) => (
  <Pressable
    onPress={onToggle}
    accessibilityRole="switch"
    accessibilityState={{ checked: value }}
    accessibilityLabel={title}
    style={({ pressed }) => [styles.optionRow, pressed && styles.optionPressed]}
  >
    <View style={styles.iconBox}>
      <Text style={styles.iconText}>{icon}</Text>
    </View>
    <View style={styles.rowText}>
      <Text style={styles.optionTitle}>{title}</Text>
      <Text style={styles.optionSub}>{subtitle}</Text>
    </View>
    <View style={[styles.pillToggle, value ? styles.pillOn : styles.pillOff]}>
      <Text style={[styles.pillText, value ? styles.pillTextOn : styles.pillTextOff]}>
        {value ? 'ON' : 'OFF'}
      </Text>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#121936',
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titlePill: {
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.round,
    borderWidth: 1.5,
    borderColor: '#FFD166',
  },
  titleText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFD166',
    letterSpacing: 0.8,
  },
  spacer: {
    width: 72,
  },
  card: {
    gap: spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(22, 31, 64, 0.85)',
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    borderColor: 'rgba(148, 163, 184, 0.35)',
    padding: spacing.md,
    minHeight: 68,
    gap: spacing.md,
  },
  optionPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 2,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 20,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  optionSub: {
    fontSize: 12,
    color: '#94A3B8',
  },
  pillToggle: {
    minWidth: 56,
    height: 34,
    borderRadius: radii.round,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  pillOn: {
    backgroundColor: colors.success,
    borderBottomWidth: 3,
    borderBottomColor: '#17623D',
  },
  pillOff: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderWidth: 1.5,
    borderColor: '#475569',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  pillTextOn: {
    color: '#FFFFFF',
  },
  pillTextOff: {
    color: '#94A3B8',
  },
  infoCard: {
    backgroundColor: 'rgba(22, 31, 64, 0.85)',
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(148, 163, 184, 0.35)',
    gap: spacing.xs,
  },
  infoBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#38BDF8',
    letterSpacing: 0.6,
  },
  muted: {
    fontSize: 14,
    color: '#CBD5E1',
    lineHeight: 20,
  },
});
