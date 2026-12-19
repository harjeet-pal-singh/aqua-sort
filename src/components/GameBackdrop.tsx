import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

type Props = {
  reducedMotion?: boolean;
};

const SPARKLES = [
  { x: '12%', y: '10%', size: 4, color: '#FFD166', delay: 0 },
  { x: '84%', y: '14%', size: 5, color: '#4CC9F0', delay: 400 },
  { x: '26%', y: '24%', size: 3, color: '#FFFFFF', delay: 800 },
  { x: '72%', y: '28%', size: 4, color: '#FFD166', delay: 200 },
  { x: '15%', y: '52%', size: 3, color: '#4CC9F0', delay: 600 },
  { x: '88%', y: '58%', size: 4, color: '#FF758F', delay: 1000 },
  { x: '35%', y: '76%', size: 4, color: '#FFD166', delay: 300 },
  { x: '76%', y: '84%', size: 3, color: '#FFFFFF', delay: 700 },
  { x: '8%', y: '88%', size: 5, color: '#4CC9F0', delay: 500 },
];

export const GameBackdrop: React.FC<Props> = ({ reducedMotion = false }) => {
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    if (reducedMotion) {
      pulse.setValue(0.65);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.35,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reducedMotion]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="bgGrad" x1="0" y1="0" x2="0.2" y2="1">
            <Stop offset="0%" stopColor="#121936" />
            <Stop offset="50%" stopColor="#1B254B" />
            <Stop offset="100%" stopColor="#261C47" />
          </LinearGradient>
          <RadialGradient id="glowTop" cx="50%" cy="18%" r="48%">
            <Stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
            <Stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="glowBottom" cx="50%" cy="82%" r="45%">
            <Stop offset="0%" stopColor="#A855F7" stopOpacity="0.22" />
            <Stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
          </RadialGradient>
        </Defs>

        <Rect x="0" y="0" width="100" height="100" fill="url(#bgGrad)" />
        <Circle cx="50" cy="18" r="48" fill="url(#glowTop)" />
        <Circle cx="50" cy="82" r="45" fill="url(#glowBottom)" />
      </Svg>

      {/* Glittering ambient stars */}
      {SPARKLES.map((sp, idx) => (
        <Animated.View
          key={idx}
          style={[
            styles.sparkle,
            {
              left: sp.x as `${number}%`,
              top: sp.y as `${number}%`,
              width: sp.size,
              height: sp.size,
              borderRadius: sp.size / 2,
              backgroundColor: sp.color,
              opacity: idx % 2 === 0 ? pulse : 0.7,
              shadowColor: sp.color,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  sparkle: {
    position: 'absolute',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 3,
  },
});
