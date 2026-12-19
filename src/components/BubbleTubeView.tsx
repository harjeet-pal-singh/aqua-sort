import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { BALL_VISUALS, BallColorId, isTubeSolved } from '../game/sortEngine';
import { radii, spacing } from '../theme/spacing';

type Props = {
  index: number;
  balls: BallColorId[];
  capacity: number;
  isSelected: boolean;
  hintRole: 'from' | 'to' | null;
  reducedMotion: boolean;
  ballSize: number;
  onPress: (index: number) => void;
};

export const BubbleTubeView: React.FC<Props> = ({
  index,
  balls,
  capacity,
  isSelected,
  hintRole,
  reducedMotion,
  ballSize,
  onPress,
}) => {
  const solved = balls.length > 0 && isTubeSolved(balls, capacity);
  const liftAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const target = isSelected ? -14 : 0;
    if (reducedMotion) {
      liftAnim.setValue(target);
    } else {
      Animated.spring(liftAnim, {
        toValue: target,
        friction: 5,
        tension: 120,
        useNativeDriver: true,
      }).start();
    }
  }, [isSelected, liftAnim, reducedMotion]);

  const tubeWidth = ballSize + 14;
  const tubeHeight = capacity * (ballSize + 4) + 22;

  return (
    <Pressable
      onPress={() => onPress(index)}
      accessibilityRole="button"
      accessibilityLabel={`Bubble Tube ${index + 1}, ${balls.length} of ${capacity} bubbles${
        solved ? ', solved' : ''
      }`}
      style={styles.container}
    >
      <View style={styles.topTagSlot}>
        {solved ? (
          <View style={styles.solvedPill}>
            <Text style={styles.solvedText}>★</Text>
          </View>
        ) : hintRole ? (
          <View
            style={[
              styles.hintPill,
              hintRole === 'from' ? styles.hintFrom : styles.hintTo,
            ]}
          >
            <Text style={styles.hintText}>{hintRole === 'from' ? 'PICK' : 'DROP'}</Text>
          </View>
        ) : null}
      </View>

      <View
        style={[
          styles.tube,
          {
            width: tubeWidth,
            height: tubeHeight,
            borderColor: isSelected
              ? '#72EFDD'
              : hintRole
              ? '#FFE66D'
              : solved
              ? '#86EFAC'
              : 'rgba(255, 255, 255, 0.45)',
            backgroundColor: isSelected
              ? 'rgba(114, 239, 221, 0.14)'
              : solved
              ? 'rgba(134, 239, 172, 0.14)'
              : 'rgba(255, 255, 255, 0.08)',
          },
        ]}
      >
        <View style={styles.stack}>
          {balls.map((colorId, idx) => {
            const v = BALL_VISUALS[colorId];
            const isTop = idx === balls.length - 1;
            const gradId = `bub_${index}_${idx}_${colorId}`;
            const r = ballSize / 2;

            return (
              <Animated.View
                key={`${index}-${idx}-${colorId}`}
                style={{ transform: isTop ? [{ translateY: liftAnim }] : undefined }}
              >
                <Svg width={ballSize} height={ballSize} viewBox={`0 0 ${ballSize} ${ballSize}`}>
                  <Defs>
                    <RadialGradient id={gradId} cx="35%" cy="30%" r="68%">
                      <Stop offset="0%" stopColor={v.topColor} />
                      <Stop offset="55%" stopColor={v.color} />
                      <Stop offset="100%" stopColor={v.deepColor} />
                    </RadialGradient>
                  </Defs>
                  <Circle cx={r} cy={r} r={r - 1} fill={`url(#${gradId})`} />
                  <Circle cx={r * 0.65} cy={r * 0.6} r={r * 0.22} fill="rgba(255,255,255,0.65)" />
                </Svg>
              </Animated.View>
            );
          })}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  topTagSlot: {
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  solvedPill: {
    backgroundColor: '#22C55E',
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  solvedText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  hintPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.round,
  },
  hintFrom: {
    backgroundColor: '#72EFDD',
  },
  hintTo: {
    backgroundColor: '#FFE66D',
  },
  hintText: {
    color: '#1D2B64',
    fontSize: 10,
    fontWeight: '900',
  },
  tube: {
    borderWidth: 2,
    borderTopWidth: 1.5,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    paddingBottom: 6,
    paddingHorizontal: 4,
    justifyContent: 'flex-end',
    alignItems: 'center',
    overflow: 'hidden',
  },
  stack: {
    flexDirection: 'column-reverse',
    alignItems: 'center',
    gap: 4,
  },
});
