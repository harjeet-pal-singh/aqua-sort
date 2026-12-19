import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, PanResponder, StyleSheet, Text, View } from 'react-native';
import { PuzzleObject } from '../game/types';
import { colors } from '../theme/colors';
import { radii } from '../theme/spacing';
import { ObjectIllustration } from './ObjectIllustration';

type Props = {
  item: PuzzleObject;
  startX: number;
  startY: number;
  itemSize: number;
  isSelected: boolean;
  isHinted: boolean;
  reducedMotion: boolean;
  onDragStart: (objectId: string) => void;
  onDragMove: (objectId: string, boardX: number, boardY: number) => void;
  onDragEnd: (objectId: string, boardX: number, boardY: number) => boolean;
  onTap: (objectId: string) => void;
};

export const DraggableObject: React.FC<Props> = ({
  item,
  startX,
  startY,
  itemSize,
  isSelected,
  isHinted,
  reducedMotion,
  onDragStart,
  onDragMove,
  onDragEnd,
  onTap,
}) => {
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const scale = useRef(new Animated.Value(1)).current;

  // Keep latest callbacks in refs so PanResponder never captures stale closures
  const callbacksRef = useRef({
    startX,
    startY,
    reducedMotion,
    onDragStart,
    onDragMove,
    onDragEnd,
    onTap,
  });
  callbacksRef.current = {
    startX,
    startY,
    reducedMotion,
    onDragStart,
    onDragMove,
    onDragEnd,
    onTap,
  };

  useEffect(() => {
    pan.setValue({ x: 0, y: 0 });
    scale.setValue(1);
  }, [item.id, startX, startY, pan, scale]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          callbacksRef.current.onDragStart(item.id);
          if (!callbacksRef.current.reducedMotion) {
            Animated.spring(scale, {
              toValue: 1.12,
              useNativeDriver: false,
              friction: 6,
            }).start();
          }
        },
        onPanResponderMove: (_, gesture) => {
          pan.setValue({ x: gesture.dx, y: gesture.dy });
          callbacksRef.current.onDragMove(
            item.id,
            callbacksRef.current.startX + gesture.dx,
            callbacksRef.current.startY + gesture.dy
          );
        },
        onPanResponderRelease: (_, gesture) => {
          const isTap = Math.abs(gesture.dx) < 6 && Math.abs(gesture.dy) < 6;
          if (!callbacksRef.current.reducedMotion) {
            Animated.spring(scale, {
              toValue: 1,
              useNativeDriver: false,
              friction: 6,
            }).start();
          } else {
            scale.setValue(1);
          }

          if (isTap) {
            pan.setValue({ x: 0, y: 0 });
            callbacksRef.current.onTap(item.id);
            return;
          }

          const accepted = callbacksRef.current.onDragEnd(
            item.id,
            callbacksRef.current.startX + gesture.dx,
            callbacksRef.current.startY + gesture.dy
          );

          if (!accepted) {
            if (callbacksRef.current.reducedMotion) {
              pan.setValue({ x: 0, y: 0 });
            } else {
              // Brief playful shake if dropped near a target, then spring home
              Animated.sequence([
                Animated.timing(pan.x, {
                  toValue: gesture.dx - 10,
                  duration: 45,
                  useNativeDriver: false,
                }),
                Animated.timing(pan.x, {
                  toValue: gesture.dx + 10,
                  duration: 45,
                  useNativeDriver: false,
                }),
                Animated.spring(pan, {
                  toValue: { x: 0, y: 0 },
                  useNativeDriver: false,
                  friction: 7,
                  tension: 80,
                }),
              ]).start();
            }
          }
        },
        onPanResponderTerminate: () => {
          scale.setValue(1);
          pan.setValue({ x: 0, y: 0 });
        },
      }),
    [item.id, pan, scale]
  );

  return (
    <Animated.View
      {...panResponder.panHandlers}
      accessibilityRole="button"
      accessibilityLabel={`${item.label}, draggable item`}
      style={[
        styles.card,
        {
          width: itemSize,
          height: itemSize,
          left: startX - itemSize / 2,
          top: startY - itemSize / 2,
          transform: [{ translateX: pan.x }, { translateY: pan.y }, { scale }],
          borderColor: isHinted
            ? colors.accent
            : isSelected
            ? colors.primary
            : colors.border,
          borderWidth: isHinted || isSelected ? 2.5 : 1.5,
          backgroundColor: isHinted ? colors.accentLight : colors.surface,
        },
      ]}
    >
      <View pointerEvents="none" style={styles.inner}>
        <ObjectIllustration
          assetKey={item.assetKey}
          color={item.color}
          pattern={item.pattern}
          scale={item.size}
          size={Math.round(itemSize * 0.56)}
        />
        <Text style={styles.label} numberOfLines={1}>
          {item.label}
        </Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    borderRadius: radii.md,
    borderBottomWidth: 3,
    borderBottomColor: '#CFC9BD',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    zIndex: 10,
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.text,
    marginTop: 1,
  },
});
