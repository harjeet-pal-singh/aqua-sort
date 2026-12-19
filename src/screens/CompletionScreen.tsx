import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { JellyBackdrop } from '../components/JellyBackdrop';
import { PrimaryButton } from '../components/PrimaryButton';
import { radii, spacing } from '../theme/spacing';

type Props = {
  eyebrow: string;
  title: string;
  subtitle: string;
  nextLabel?: string;
  onNext?: () => void;
  onReplay: () => void;
  onHome: () => void;
};

export const CompletionScreen: React.FC<Props> = ({
  eyebrow,
  title,
  subtitle,
  nextLabel,
  onNext,
  onReplay,
  onHome,
}) => {
  return (
    <View style={styles.container}>
      <JellyBackdrop />

      <View style={styles.card}>
        <View style={styles.clearPill}>
          <Text style={styles.eyebrow}>{eyebrow}</Text>
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <View style={styles.actions}>
          {nextLabel && onNext && (
            <PrimaryButton
              label={nextLabel}
              variant="gold"
              onPress={onNext}
              style={styles.nextBtn}
            />
          )}
          <PrimaryButton label="↻ Play Again" variant="outline" onPress={onReplay} />
          <PrimaryButton label="← Back to Hub" variant="outline" onPress={onHome} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121E4A',
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: radii.xl,
    padding: spacing.xl,
    borderWidth: 2,
    borderColor: 'rgba(114, 239, 221, 0.5)',
    borderBottomWidth: 5,
    borderBottomColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    gap: spacing.md,
  },
  clearPill: {
    backgroundColor: 'rgba(34, 197, 94, 0.22)',
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.round,
    borderWidth: 1.5,
    borderColor: '#86EFAC',
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    color: '#86EFAC',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#E2E8F0',
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  nextBtn: {
    minHeight: 56,
  },
});
