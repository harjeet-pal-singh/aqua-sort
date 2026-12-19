import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { radii, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'gold';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

export const PrimaryButton: React.FC<Props> = ({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
  accessibilityLabel,
}) => {
  const showWaterSheen = variant !== 'ghost';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {showWaterSheen && <View pointerEvents="none" style={styles.waterSheen} />}
      <Text
        style={[
          typography.button,
          styles.labelText,
          variant === 'gold' && styles.goldText,
          disabled && styles.disabledText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    minHeight: spacing.minTouchTarget,
    minWidth: spacing.minTouchTarget,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.xl,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  waterSheen: {
    position: 'absolute',
    top: 3,
    left: 12,
    right: 12,
    height: '34%',
    borderRadius: radii.round,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
  primary: {
    backgroundColor: '#0EA5E9',
    borderWidth: 1.5,
    borderColor: '#7DD3FC',
    borderBottomWidth: 4,
    borderBottomColor: '#0369A1',
  },
  secondary: {
    backgroundColor: '#F43F5E',
    borderWidth: 1.5,
    borderColor: '#FDA4AF',
    borderBottomWidth: 4,
    borderBottomColor: '#BE123C',
  },
  gold: {
    backgroundColor: '#F59E0B',
    borderWidth: 1.5,
    borderColor: '#FDE047',
    borderBottomWidth: 4,
    borderBottomColor: '#B45309',
  },
  outline: {
    backgroundColor: 'rgba(14, 165, 233, 0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(125, 211, 252, 0.55)',
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(3, 105, 161, 0.7)',
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  pressed: {
    opacity: 0.92,
    transform: [{ translateY: 2 }],
    borderBottomWidth: 2,
  },
  disabled: {
    opacity: 0.42,
  },
  labelText: {
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  goldText: {
    color: '#2B1900',
  },
  disabledText: {
    color: 'rgba(255, 255, 255, 0.65)',
  },
});
