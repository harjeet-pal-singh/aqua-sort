import React, { useEffect, useRef } from 'react';
import { Animated, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Rect, Stop } from 'react-native-svg';
import { BALL_VISUALS, BallColorId, isTubeSolved } from '../game/sortEngine';
import { radii, spacing } from '../theme/spacing';

type Props = {
  index: number;
  balls: BallColorId[];
  capacity: number;
  isSelected: boolean;
  pourOffset: { dx: number; dy: number; dir: 1 | -1 } | null;
  justReceived?: boolean;
  hintRole: 'from' | 'to' | null;
  reducedMotion: boolean;
  ballSize: number;
  onLayoutMeasure?: (
    index: number,
    layout: { x: number; y: number; width: number; height: number }
  ) => void;
  onPress: (index: number) => void;
};

export const TubeView: React.FC<Props> = ({
  index,
  balls,
  capacity,
  isSelected,
  pourOffset,
  justReceived = false,
  hintRole,
  reducedMotion,
  ballSize,
  onLayoutMeasure,
  onPress,
}) => {
  const solved = balls.length > 0 && isTubeSolved(balls, capacity);
  const animX = useRef(new Animated.Value(0)).current;
  const animY = useRef(new Animated.Value(0)).current;
  const animTilt = useRef(new Animated.Value(0)).current;
  const riseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reducedMotion) {
      animX.setValue(0);
      animY.setValue(isSelected ? -14 : 0);
      animTilt.setValue(0);
      return;
    }

    if (pourOffset) {
      Animated.parallel([
        Animated.timing(animX, {
          toValue: pourOffset.dx,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(animY, {
          toValue: pourOffset.dy,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(animTilt, {
          toValue: pourOffset.dir,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(animX, {
          toValue: 0,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.spring(animY, {
          toValue: isSelected ? -14 : 0,
          friction: 6,
          tension: 110,
          useNativeDriver: true,
        }),
        Animated.spring(animTilt, {
          toValue: isSelected ? -0.18 : 0,
          friction: 6,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [animTilt, animX, animY, isSelected, pourOffset, reducedMotion]);

  useEffect(() => {
    if (justReceived && !reducedMotion) {
      riseAnim.setValue(0.15);
      Animated.timing(riseAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }).start();
    } else {
      riseAnim.setValue(1);
    }
  }, [justReceived, riseAnim, reducedMotion]);

  const rotate = animTilt.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-42deg', '0deg', '42deg'],
  });

  const tubeWidth = ballSize + 14;
  const layerHeight = Math.round(ballSize * 1.28);
  const tubeHeight = capacity * layerHeight + 34;

  const handleLayout = (e: LayoutChangeEvent) => {
    if (onLayoutMeasure) {
      onLayoutMeasure(index, e.nativeEvent.layout);
    }
  };

  return (
    <Pressable
      onLayout={handleLayout}
      onPress={() => onPress(index)}
      accessibilityRole="button"
      accessibilityLabel={`Glass ${index + 1}, ${balls.length} of ${capacity} layers${
        solved ? ', solved' : ''
      }`}
      style={[styles.container, pourOffset && styles.pouringZ]}
    >
      {/* Top Status Tag */}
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
            <Text style={styles.hintText}>{hintRole === 'from' ? 'POUR' : 'HERE'}</Text>
          </View>
        ) : null}
      </View>

      {/* Tall Glowing Glass Tube */}
      <Animated.View
        style={[
          styles.tube,
          {
            width: tubeWidth,
            height: tubeHeight,
            transform: [{ translateX: animX }, { translateY: animY }, { rotate }],
            borderColor:
              isSelected || pourOffset
                ? '#72EFDD'
                : hintRole
                ? '#FFE66D'
                : solved
                ? '#86EFAC'
                : 'rgba(255, 255, 255, 0.5)',
            backgroundColor: isSelected
              ? 'rgba(114, 239, 221, 0.14)'
              : solved
              ? 'rgba(134, 239, 172, 0.14)'
              : 'rgba(255, 255, 255, 0.09)',
          },
        ]}
      >
        <View style={styles.rim} />

        {/* Liquid Layers stacked bottom-to-top */}
        <View style={styles.liquidStack}>
          {balls.map((colorId, idx) => {
            const v = BALL_VISUALS[colorId];
            const isTop = idx === balls.length - 1;
            const gradId = `liq_${index}_${idx}_${colorId}`;
            const innerW = tubeWidth - 8;

            return (
              <Animated.View
                key={`${index}-${idx}-${colorId}`}
                style={
                  isTop && justReceived
                    ? { transform: [{ scaleY: riseAnim }] }
                    : undefined
                }
              >
                <Svg
                  width={innerW}
                  height={layerHeight}
                  viewBox={`0 0 ${innerW} ${layerHeight}`}
                >
                  <Defs>
                    <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="0.4">
                      <Stop offset="0%" stopColor={v.topColor} />
                      <Stop offset="50%" stopColor={v.color} />
                      <Stop offset="100%" stopColor={v.deepColor} />
                    </LinearGradient>
                  </Defs>
                  <Rect
                    x="0"
                    y="0"
                    width={innerW}
                    height={layerHeight}
                    fill={`url(#${gradId})`}
                  />
                  {isTop && (
                    <Ellipse
                      cx={innerW / 2}
                      cy={3}
                      rx={innerW * 0.46}
                      ry={3}
                      fill="rgba(255, 255, 255, 0.5)"
                    />
                  )}
                </Svg>
              </Animated.View>
            );
          })}
        </View>

        <View pointerEvents="none" style={styles.glassHighlight} />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  pouringZ: {
    zIndex: 20,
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
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    padding: 3,
    justifyContent: 'flex-end',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  rim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  liquidStack: {
    flexDirection: 'column-reverse',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    overflow: 'hidden',
  },
  glassHighlight: {
    position: 'absolute',
    top: 10,
    bottom: 14,
    left: 5,
    width: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
  },
});
