import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { isJellyTubeSolved, JELLY_VISUALS, JellyColorId } from '../game/jellyEngine';
import { radii, spacing } from '../theme/spacing';

type Props = {
  index: number;
  jellies: JellyColorId[];
  capacity: number;
  isSelected: boolean;
  hintRole: 'from' | 'to' | null;
  reducedMotion: boolean;
  cubeSize: number;
  onPress: (index: number) => void;
};

export const JellyTubeView: React.FC<Props> = ({
  index,
  jellies,
  capacity,
  isSelected,
  hintRole,
  reducedMotion,
  cubeSize,
  onPress,
}) => {
  const solved = jellies.length > 0 && isJellyTubeSolved(jellies, capacity);
  const liftAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const target = isSelected ? -15 : 0;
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

  const tubeWidth = cubeSize + 16;
  const tubeHeight = capacity * (cubeSize + 4) + 18;

  return (
    <Pressable
      onPress={() => onPress(index)}
      accessibilityRole="button"
      accessibilityLabel={`Crystal Tube ${index + 1}, ${jellies.length} of ${capacity} jellies${
        solved ? ', solved' : ''
      }`}
      style={styles.container}
    >
      {/* Top Status Pill */}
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

      {/* Translucent Crystal Tube */}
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
              ? '#80ED99'
              : 'rgba(255, 255, 255, 0.38)',
            backgroundColor: isSelected
              ? 'rgba(114, 239, 221, 0.14)'
              : solved
              ? 'rgba(128, 237, 153, 0.14)'
              : 'rgba(255, 255, 255, 0.08)',
          },
        ]}
      >
        <View style={styles.tubeRim} />

        {/* 3D Jelly Cubes stacked bottom-to-top */}
        <View style={styles.stack}>
          {jellies.map((colorId, idx) => {
            const v = JELLY_VISUALS[colorId];
            const isTop = idx === jellies.length - 1;
            const gradId = `j_${index}_${idx}_${colorId}`;

            return (
              <Animated.View
                key={`${index}-${idx}-${colorId}`}
                style={{ transform: isTop ? [{ translateY: liftAnim }] : undefined }}
              >
                <Svg width={cubeSize} height={cubeSize} viewBox={`0 0 ${cubeSize} ${cubeSize}`}>
                  <Defs>
                    <LinearGradient id={gradId} x1="0" y1="0" x2="0.3" y2="1">
                      <Stop offset="0%" stopColor={v.topColor} />
                      <Stop offset="55%" stopColor={v.bodyColor} />
                      <Stop offset="100%" stopColor={v.bottomColor} />
                    </LinearGradient>
                  </Defs>
                  {/* 3D Bottom Shadow Lip */}
                  <Rect
                    x="1"
                    y={4}
                    width={cubeSize - 2}
                    height={cubeSize - 4}
                    rx={10}
                    fill={v.bottomColor}
                  />
                  {/* Main Glossy Jelly Cube */}
                  <Rect
                    x="1"
                    y="0"
                    width={cubeSize - 2}
                    height={cubeSize - 5}
                    rx={10}
                    fill={`url(#${gradId})`}
                  />
                  {/* Top 3D Bevel Edge */}
                  <Rect
                    x="6"
                    y="2.5"
                    width={cubeSize - 12}
                    height={4}
                    rx={2}
                    fill="rgba(255,255,255,0.45)"
                  />
                  {/* Specular Shine Dot */}
                  <Circle
                    cx={cubeSize * 0.24}
                    cy={cubeSize * 0.25}
                    r={2.5}
                    fill="rgba(255,255,255,0.65)"
                  />
                  <SvgText
                    x={cubeSize / 2}
                    y={(cubeSize - 5) / 2 + 5}
                    fontSize={Math.round(cubeSize * 0.4)}
                    fontWeight="bold"
                    fill="#FFFFFF"
                    textAnchor="middle"
                  >
                    {v.symbol}
                  </SvgText>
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
    backgroundColor: '#2EC4B6',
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
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    paddingBottom: 6,
    paddingHorizontal: 4,
    justifyContent: 'flex-end',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  tubeRim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  stack: {
    flexDirection: 'column-reverse',
    alignItems: 'center',
    gap: 4,
  },
});
