import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

export type BackdropTheme = 'aurora' | 'ocean' | 'sunset';

type Props = {
  reducedMotion?: boolean;
  theme?: BackdropTheme;
};

const THEME_PALETTES: Record<
  BackdropTheme,
  { c1: string; c2: string; c3: string; glowA: string; glowB: string }
> = {
  aurora: {
    c1: '#121E4A',
    c2: '#2E1F64',
    c3: '#134E6F',
    glowA: '#38BDF8',
    glowB: '#F43F5E',
  },
  ocean: {
    c1: '#0A2463',
    c2: '#1E5F74',
    c3: '#0F4C5C',
    glowA: '#72EFDD',
    glowB: '#38BDF8',
  },
  sunset: {
    c1: '#2B1055',
    c2: '#6A1B4D',
    c3: '#9A3412',
    glowA: '#F59E0B',
    glowB: '#EC4899',
  },
};

const BUBBLES = [
  { x: '10%', y: '14%', size: 12, color: '#72EFDD' },
  { x: '84%', y: '18%', size: 16, color: '#FFE66D' },
  { x: '22%', y: '38%', size: 10, color: '#FF8FA3' },
  { x: '76%', y: '48%', size: 14, color: '#C77DFF' },
  { x: '14%', y: '70%', size: 11, color: '#80ED99' },
  { x: '88%', y: '76%', size: 15, color: '#72EFDD' },
  { x: '48%', y: '10%', size: 9, color: '#FFFFFF' },
  { x: '52%', y: '86%', size: 12, color: '#7DD3FC' },
];

export const JellyBackdrop: React.FC<Props> = ({
  reducedMotion = false,
  theme = 'aurora',
}) => {
  const shimmer = useRef(new Animated.Value(0.45)).current;
  const floatY = useRef(new Animated.Value(0)).current;
  const palette = THEME_PALETTES[theme];

  useEffect(() => {
    if (reducedMotion) {
      shimmer.setValue(0.6);
      floatY.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(shimmer, {
            toValue: 0.95,
            duration: 2200,
            useNativeDriver: true,
          }),
          Animated.timing(shimmer, {
            toValue: 0.4,
            duration: 2200,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(floatY, {
            toValue: -12,
            duration: 2600,
            useNativeDriver: true,
          }),
          Animated.timing(floatY, {
            toValue: 0,
            duration: 2600,
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatY, shimmer, reducedMotion]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="auroraGrad" x1="0" y1="0" x2="0.8" y2="1">
            <Stop offset="0%" stopColor={palette.c1} />
            <Stop offset="48%" stopColor={palette.c2} />
            <Stop offset="100%" stopColor={palette.c3} />
          </LinearGradient>
          <RadialGradient id="glowA" cx="22%" cy="18%" r="48%">
            <Stop offset="0%" stopColor={palette.glowA} stopOpacity="0.35" />
            <Stop offset="100%" stopColor={palette.glowA} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="glowB" cx="80%" cy="76%" r="50%">
            <Stop offset="0%" stopColor={palette.glowB} stopOpacity="0.28" />
            <Stop offset="100%" stopColor={palette.glowB} stopOpacity="0" />
          </RadialGradient>
        </Defs>

        <Rect x="0" y="0" width="100" height="100" fill="url(#auroraGrad)" />
        <Circle cx="22" cy="18" r="48" fill="url(#glowA)" />
        <Circle cx="80" cy="76" r="50" fill="url(#glowB)" />
      </Svg>

      {BUBBLES.map((b, idx) => (
        <Animated.View
          key={idx}
          style={[
            styles.bubble,
            {
              left: b.x as `${number}%`,
              top: b.y as `${number}%`,
              width: b.size,
              height: b.size,
              borderRadius: b.size / 2,
              borderColor: b.color,
              backgroundColor: 'rgba(255,255,255,0.12)',
              opacity: idx % 2 === 0 ? shimmer : 0.55,
              transform: [{ translateY: idx % 2 === 0 ? floatY : 0 }],
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  bubble: {
    position: 'absolute',
    borderWidth: 1.5,
  },
});
