import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { PuzzleObject, TargetSlot } from '../game/types';
import { colors } from '../theme/colors';
import { radii, spacing } from '../theme/spacing';
import { ObjectIllustration } from './ObjectIllustration';

type Props = {
  target: TargetSlot;
  centerX: number;
  centerY: number;
  slotSize: number;
  placedObjects: PuzzleObject[];
  capacity: number;
  isHinted: boolean;
  isHovered: boolean;
  canTapPlace: boolean;
  reducedMotion?: boolean;
  onPress: (targetId: string) => void;
};

export const TargetSlotView: React.FC<Props> = ({
  target,
  centerX,
  centerY,
  slotSize,
  placedObjects,
  capacity,
  isHinted,
  isHovered,
  canTapPlace,
  reducedMotion = false,
  onPress,
}) => {
  const placedCount = placedObjects.length;
  const isFull = placedCount >= capacity;
  const accent = target.accentColor ?? colors.primary;

  const popScale = useRef(new Animated.Value(1)).current;
  const prevCount = useRef(placedCount);

  useEffect(() => {
    if (placedCount > prevCount.current && !reducedMotion) {
      Animated.sequence([
        Animated.timing(popScale, {
          toValue: 1.12,
          duration: 90,
          useNativeDriver: false,
        }),
        Animated.spring(popScale, {
          toValue: 1,
          friction: 5,
          useNativeDriver: false,
        }),
      ]).start();
    }
    prevCount.current = placedCount;
  }, [placedCount, popScale, reducedMotion]);

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          left: centerX - slotSize / 2,
          top: centerY - slotSize / 2,
          width: slotSize,
          height: slotSize,
          transform: [{ scale: popScale }],
        },
      ]}
    >
      <Pressable
        onPress={() => onPress(target.id)}
        accessibilityRole="button"
        accessibilityLabel={`${target.label} slot, ${placedCount} of ${capacity} placed`}
        style={[
          styles.slot,
          {
            borderColor: isHinted
              ? colors.accent
              : isHovered
              ? colors.primary
              : isFull
              ? colors.success
              : accent,
            backgroundColor: isHinted
              ? colors.accentLight
              : isHovered
              ? colors.primaryLight
              : isFull
              ? colors.successLight
              : '#FFFFFF',
            borderStyle: isFull || isHovered || isHinted ? 'solid' : 'dashed',
            borderWidth: isHinted || isHovered ? 2.5 : 2,
          },
          canTapPlace && !isFull && styles.tapReady,
        ]}
      >
        <View
          style={[
            styles.countPill,
            { backgroundColor: isFull ? colors.success : accent },
          ]}
        >
          <Text style={styles.countText}>
            {isFull ? '✓' : `${placedCount}/${capacity}`}
          </Text>
        </View>

        {placedCount > 0 ? (
          <View style={styles.placedRow}>
            {placedObjects.slice(0, 3).map((obj) => (
              <ObjectIllustration
                key={obj.id}
                assetKey={obj.assetKey}
                color={obj.color}
                pattern={obj.pattern}
                size={Math.round(slotSize * (placedCount > 1 ? 0.34 : 0.48))}
              />
            ))}
          </View>
        ) : (
          <View style={styles.ghostWrap}>
            <ObjectIllustration
              assetKey={target.iconKey ?? 'cup'}
              color={accent}
              pattern={target.pattern}
              size={Math.round(slotSize * 0.42)}
            />
          </View>
        )}

        <Text style={styles.label} numberOfLines={1}>
          {target.label}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
  },
  slot: {
    flex: 1,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    elevation: 2,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  tapReady: {
    elevation: 5,
  },
  countPill: {
    position: 'absolute',
    top: -8,
    right: -6,
    minWidth: 24,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  countText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  placedRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  ghostWrap: {
    opacity: 0.42,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.text,
    marginTop: 2,
  },
});
