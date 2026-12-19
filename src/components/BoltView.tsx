import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { isBoltSolved, NUT_VISUALS, NutItem } from '../game/nutSortEngine';
import { radii, spacing } from '../theme/spacing';

type Props = {
  index: number;
  nuts: NutItem[];
  capacity: number;
  isSelected: boolean;
  hintRole: 'from' | 'to' | null;
  reducedMotion: boolean;
  nutWidth: number;
  onPress: (index: number) => void;
};

export const BoltView: React.FC<Props> = ({
  index,
  nuts,
  capacity,
  isSelected,
  hintRole,
  reducedMotion,
  nutWidth,
  onPress,
}) => {
  const solved = nuts.length > 0 && isBoltSolved(nuts, capacity);
  const liftAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const target = isSelected ? -15 : 0;
    if (reducedMotion) {
      liftAnim.setValue(target);
    } else {
      Animated.spring(liftAnim, {
        toValue: target,
        friction: 6,
        tension: 120,
        useNativeDriver: true,
      }).start();
    }
  }, [isSelected, liftAnim, reducedMotion]);

  const nutHeight = Math.round(nutWidth * 0.44);
  const rodHeight = capacity * (nutHeight + 4) + 18;
  const rodWidth = Math.round(nutWidth * 0.32);

  return (
    <Pressable
      onPress={() => onPress(index)}
      accessibilityRole="button"
      accessibilityLabel={`Bolt ${index + 1}, ${nuts.length} of ${capacity} nuts${
        solved ? ', solved' : ''
      }`}
      style={[
        styles.container,
        isSelected && styles.containerSelected,
        hintRole && styles.containerHint,
      ]}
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
            <Text style={styles.hintText}>{hintRole === 'from' ? 'PICK' : 'DROP'}</Text>
          </View>
        ) : null}
      </View>

      {/* Metallic Threaded Bolt + 3D SVG Hex Nuts */}
      <View style={[styles.boltArea, { width: nutWidth + 8, height: rodHeight }]}>
        <Svg
          width={rodWidth}
          height={rodHeight}
          style={styles.rodSvg}
          viewBox={`0 0 ${rodWidth} ${rodHeight}`}
        >
          <Defs>
            <LinearGradient id="rodGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor="#64748B" />
              <Stop offset="35%" stopColor="#E2E8F0" />
              <Stop offset="70%" stopColor="#94A3B8" />
              <Stop offset="100%" stopColor="#475569" />
            </LinearGradient>
          </Defs>
          <Rect
            x="0"
            y="0"
            width={rodWidth}
            height={rodHeight}
            rx={4}
            fill="url(#rodGrad)"
          />
          {Array.from({ length: 8 }).map((_, i) => (
            <Rect
              key={i}
              x="1"
              y={8 + i * ((rodHeight - 14) / 8)}
              width={rodWidth - 2}
              height={2}
              fill="rgba(15, 23, 42, 0.35)"
            />
          ))}
        </Svg>

        {/* Stacked 3D Nuts */}
        <View style={styles.nutsStack}>
          {nuts.map((nut, idx) => {
            const isTop = idx === nuts.length - 1;
            const visual = NUT_VISUALS[nut.color];
            const fill = nut.hidden ? '#475569' : visual.color;
            const lip = nut.hidden ? '#1E293B' : visual.lipColor;
            const label = nut.hidden ? '?' : visual.symbol;

            return (
              <Animated.View
                key={`${index}-${idx}-${nut.color}`}
                style={{ transform: isTop ? [{ translateY: liftAnim }] : undefined }}
              >
                <Svg width={nutWidth} height={nutHeight} viewBox={`0 0 ${nutWidth} ${nutHeight}`}>
                  {/* Bottom 3D lip */}
                  <Rect
                    x="0"
                    y={3}
                    width={nutWidth}
                    height={nutHeight - 3}
                    rx={6}
                    fill={lip}
                  />
                  {/* Main nut body */}
                  <Rect
                    x="0"
                    y="0"
                    width={nutWidth}
                    height={nutHeight - 4}
                    rx={6}
                    fill={fill}
                  />
                  {/* Subtle top metallic edge */}
                  <Rect
                    x="4"
                    y="1.5"
                    width={nutWidth - 8}
                    height={2.5}
                    rx={1.5}
                    fill="rgba(255,255,255,0.35)"
                  />
                  {/* Facet lines */}
                  <Rect
                    x={nutWidth * 0.22}
                    y="2"
                    width={1.5}
                    height={nutHeight - 8}
                    fill="rgba(255,255,255,0.22)"
                  />
                  <Rect
                    x={nutWidth * 0.78}
                    y="2"
                    width={1.5}
                    height={nutHeight - 8}
                    fill="rgba(0,0,0,0.18)"
                  />
                  <SvgText
                    x={nutWidth / 2}
                    y={(nutHeight - 4) / 2 + 4}
                    fontSize="12"
                    fontWeight="bold"
                    fill="#FFFFFF"
                    textAnchor="middle"
                  >
                    {label}
                  </SvgText>
                </Svg>
              </Animated.View>
            );
          })}
        </View>
      </View>

      {/* Metallic Bolt Base */}
      <View
        style={[
          styles.boltBase,
          {
            width: nutWidth + 12,
            backgroundColor: solved ? '#17C978' : '#64748B',
            borderBottomColor: solved ? '#0F8A52' : '#334155',
          },
        ]}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radii.lg,
  },
  containerSelected: {
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
  },
  containerHint: {
    backgroundColor: 'rgba(250, 204, 21, 0.18)',
  },
  topTagSlot: {
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  solvedPill: {
    backgroundColor: '#17C978',
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#17C978',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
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
    backgroundColor: '#38BDF8',
  },
  hintTo: {
    backgroundColor: '#FACC15',
  },
  hintText: {
    color: '#0F172A',
    fontSize: 10,
    fontWeight: '900',
  },
  boltArea: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
  },
  rodSvg: {
    position: 'absolute',
    bottom: 0,
  },
  nutsStack: {
    flexDirection: 'column-reverse',
    alignItems: 'center',
    gap: 3,
    paddingBottom: 2,
  },
  boltBase: {
    height: 12,
    borderRadius: 5,
    borderBottomWidth: 3,
  },
});
