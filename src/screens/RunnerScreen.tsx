import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Polygon,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { soundManager } from '../audio/soundManager';
import { PrimaryButton } from '../components/PrimaryButton';
import {
  createRunnerState,
  moveLane,
  RunnerState,
  stepRunnerState,
  triggerJump,
  triggerSlide,
} from '../game/runnerEngine';
import { UserSettings } from '../game/types';
import { radii, spacing } from '../theme/spacing';

const VIEW_W = 360;
const VIEW_H = 520;
const HORIZON_Y = 148;
const PLAYER_Y = 448;

function project(lanePos: number, z: number) {
  const clampedZ = Math.max(-0.1, Math.min(1.15, z));
  const p = 1 / (1 + clampedZ * 2.5);
  const y = HORIZON_Y + (PLAYER_Y - HORIZON_Y) * p;
  const laneSpacing = 104 * p;
  const x = VIEW_W / 2 + (lanePos - 1) * laneSpacing;
  return { x, y, scale: p };
}

type Props = {
  bestScore: number;
  settings: UserSettings;
  onGameOver: (score: number, coins: number, distance: number) => void;
  onBackHome: () => void;
  onOpenSettings: () => void;
};

export const RunnerScreen: React.FC<Props> = ({
  bestScore,
  settings,
  onGameOver,
  onBackHome,
  onOpenSettings,
}) => {
  const [runner, setRunner] = useState<RunnerState>(() => createRunnerState());
  const runnerRef = useRef(runner);
  runnerRef.current = runner;
  const gameOverCalledRef = useRef(false);

  useEffect(() => {
    gameOverCalledRef.current = false;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const { state: next, events } = stepRunnerState(runnerRef.current, dt);
      if (events.collectedCoin) soundManager.playSnap();
      if (events.crashed) soundManager.playInvalid();

      runnerRef.current = next;
      setRunner(next);

      if (next.status === 'crashed') {
        if (!gameOverCalledRef.current) {
          gameOverCalledRef.current = true;
          const delay = settings.reducedMotion ? 120 : 420;
          setTimeout(() => {
            onGameOver(next.score, next.coins, Math.floor(next.distance));
          }, delay);
        }
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onGameOver, settings.reducedMotion]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        soundManager.playPickup();
        setRunner((prev) => moveLane(prev, -1));
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        soundManager.playPickup();
        setRunner((prev) => moveLane(prev, 1));
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        soundManager.playButton();
        setRunner((prev) => triggerJump(prev));
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        soundManager.playUndo();
        setRunner((prev) => triggerSlide(prev));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const swipeHandledRef = useRef(false);
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          swipeHandledRef.current = false;
        },
        onPanResponderMove: (_, g) => {
          if (swipeHandledRef.current) return;
          const threshold = 24;
          if (Math.abs(g.dx) > Math.abs(g.dy)) {
            if (g.dx > threshold) {
              swipeHandledRef.current = true;
              soundManager.playPickup();
              setRunner((prev) => moveLane(prev, 1));
            } else if (g.dx < -threshold) {
              swipeHandledRef.current = true;
              soundManager.playPickup();
              setRunner((prev) => moveLane(prev, -1));
            }
          } else {
            if (g.dy < -threshold) {
              swipeHandledRef.current = true;
              soundManager.playButton();
              setRunner((prev) => triggerJump(prev));
            } else if (g.dy > threshold) {
              swipeHandledRef.current = true;
              soundManager.playUndo();
              setRunner((prev) => triggerSlide(prev));
            }
          }
        },
      }),
    []
  );

  const sortedEntities = [...runner.entities].sort((a, b) => b.z - a.z);
  const playerProj = project(runner.visualLane, 0);
  const jumpOffset = runner.jumpHeight * 72;
  const isSliding = runner.slideTimer > 0;

  return (
    <View style={styles.container}>
      <View style={styles.hud}>
        <PrimaryButton label="←" variant="outline" onPress={onBackHome} style={styles.iconBtn} />
        <View style={styles.scoreBox}>
          <Text style={styles.scoreLabel}>METRO DASH</Text>
          <Text style={styles.scoreValue}>{runner.score}</Text>
        </View>
        <View style={styles.coinBox}>
          <Text style={styles.coinText}>🪙 {runner.coins}</Text>
          <Text style={styles.bestText}>Best: {Math.max(bestScore, runner.score)}</Text>
        </View>
        <PrimaryButton label="⚙" variant="outline" onPress={onOpenSettings} style={styles.iconBtn} />
      </View>

      <View style={styles.stageWrap} {...panResponder.panHandlers}>
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="xMidYMid slice"
        >
          <Defs>
            <LinearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#140E36" />
              <Stop offset="55%" stopColor="#4C1D95" />
              <Stop offset="100%" stopColor="#F43F5E" />
            </LinearGradient>
            <LinearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#1E293B" />
              <Stop offset="100%" stopColor="#0F172A" />
            </LinearGradient>
          </Defs>

          <Rect x="0" y="0" width={VIEW_W} height={HORIZON_Y} fill="url(#skyGrad)" />
          <Circle cx={VIEW_W / 2} cy={HORIZON_Y - 12} r={42} fill="#FDBA74" opacity={0.85} />

          <Rect x="10" y={HORIZON_Y - 48} width="32" height="48" fill="#1E1B4B" />
          <Rect x="48" y={HORIZON_Y - 72} width="28" height="72" fill="#312E81" />
          <Rect x="82" y={HORIZON_Y - 38} width="36" height="38" fill="#1E1B4B" />
          <Rect x="242" y={HORIZON_Y - 64} width="34" height="64" fill="#312E81" />
          <Rect x="282" y={HORIZON_Y - 82} width="30" height="82" fill="#1E1B4B" />
          <Rect x="318" y={HORIZON_Y - 44} width="32" height="44" fill="#312E81" />

          <Rect
            x="0"
            y={HORIZON_Y}
            width={VIEW_W}
            height={VIEW_H - HORIZON_Y}
            fill="url(#groundGrad)"
          />

          <Polygon
            points={`${VIEW_W / 2 - 48},${HORIZON_Y} ${VIEW_W / 2 + 48},${HORIZON_Y} ${
              VIEW_W + 20
            },${VIEW_H} ${-20},${VIEW_H}`}
            fill="#1E243B"
          />

          {Array.from({ length: 10 }).map((_, idx) => {
            const z = ((idx - runner.trackOffset + 10) % 10) / 10;
            const p = project(1, z);
            const halfW = 145 * p.scale;
            return (
              <Line
                key={idx}
                x1={VIEW_W / 2 - halfW}
                y1={p.y}
                x2={VIEW_W / 2 + halfW}
                y2={p.y}
                stroke="rgba(148, 163, 184, 0.35)"
                strokeWidth={Math.max(1.5, 4 * p.scale)}
              />
            );
          })}

          {[-0.5, 0.5, 1.5, 2.5].map((edge, idx) => {
            const top = project(edge, 1.0);
            const bot = project(edge, -0.08);
            return (
              <Line
                key={idx}
                x1={top.x}
                y1={top.y}
                x2={bot.x}
                y2={bot.y}
                stroke={idx === 0 || idx === 3 ? '#38BDF8' : 'rgba(255,255,255,0.28)'}
                strokeWidth={idx === 0 || idx === 3 ? 3 : 2}
              />
            );
          })}

          {sortedEntities.map((ent) => {
            const { x, y, scale } = project(ent.lane, ent.z);

            if (ent.kind === 'coin') {
              const r = 14 * scale;
              return (
                <React.Fragment key={ent.id}>
                  <Circle
                    cx={x}
                    cy={y - 18 * scale}
                    r={r}
                    fill="#FFD166"
                    stroke="#FFF3B0"
                    strokeWidth={2 * scale}
                  />
                  <SvgText
                    x={x}
                    y={y - 18 * scale + 5 * scale}
                    fontSize={Math.max(8, 13 * scale)}
                    fontWeight="bold"
                    fill="#9A6B00"
                    textAnchor="middle"
                  >
                    ★
                  </SvgText>
                </React.Fragment>
              );
            }

            if (ent.kind === 'train') {
              const w = 78 * scale;
              const h = 92 * scale;
              return (
                <React.Fragment key={ent.id}>
                  <Rect
                    x={x - w / 2}
                    y={y - h}
                    width={w}
                    height={h}
                    rx={8 * scale}
                    fill="#0EA5E9"
                    stroke="#E0F2FE"
                    strokeWidth={2 * scale}
                  />
                  <Rect
                    x={x - w / 2 + 4 * scale}
                    y={y - h + 4 * scale}
                    width={w - 8 * scale}
                    height={14 * scale}
                    rx={4 * scale}
                    fill="#38BDF8"
                  />
                  <Rect
                    x={x - w * 0.34}
                    y={y - h * 0.72}
                    width={w * 0.68}
                    height={h * 0.28}
                    rx={4 * scale}
                    fill="#0F172A"
                  />
                  <Circle cx={x - w * 0.26} cy={y - 16 * scale} r={6 * scale} fill="#FEF08A" />
                  <Circle cx={x + w * 0.26} cy={y - 16 * scale} r={6 * scale} fill="#FEF08A" />
                </React.Fragment>
              );
            }

            if (ent.kind === 'barrier') {
              const w = 74 * scale;
              const h = 28 * scale;
              return (
                <React.Fragment key={ent.id}>
                  <Rect
                    x={x - w / 2}
                    y={y - h}
                    width={w}
                    height={h}
                    rx={5 * scale}
                    fill="#EF4444"
                    stroke="#FEF08A"
                    strokeWidth={2.5 * scale}
                  />
                  <SvgText
                    x={x}
                    y={y - h / 2 + 4 * scale}
                    fontSize={Math.max(8, 11 * scale)}
                    fontWeight="bold"
                    fill="#FFFFFF"
                    textAnchor="middle"
                  >
                    JUMP ▲
                  </SvgText>
                </React.Fragment>
              );
            }

            const w = 80 * scale;
            const h = 26 * scale;
            return (
              <React.Fragment key={ent.id}>
                <Rect
                  x={x - w / 2}
                  y={y - 74 * scale}
                  width={w}
                  height={h}
                  rx={5 * scale}
                  fill="#A855F7"
                  stroke="#F5D0FE"
                  strokeWidth={2 * scale}
                />
                <SvgText
                  x={x}
                  y={y - 57 * scale}
                  fontSize={Math.max(8, 10 * scale)}
                  fontWeight="bold"
                  fill="#FFFFFF"
                  textAnchor="middle"
                >
                  SLIDE ▼
                </SvgText>
              </React.Fragment>
            );
          })}

          <Circle
            cx={playerProj.x}
            cy={playerProj.y + 4}
            r={Math.max(10, 22 - runner.jumpHeight * 12)}
            fill="rgba(0,0,0,0.45)"
          />

          <Rect
            x={playerProj.x - (isSliding ? 22 : 16)}
            y={playerProj.y - jumpOffset - (isSliding ? 22 : 48)}
            width={isSliding ? 44 : 32}
            height={isSliding ? 20 : 38}
            rx={10}
            fill="#FF4D6D"
            stroke="#FFFFFF"
            strokeWidth={2.5}
          />
          <Circle
            cx={playerProj.x}
            cy={playerProj.y - jumpOffset - (isSliding ? 28 : 58)}
            r={12}
            fill="#FFD166"
            stroke="#FFFFFF"
            strokeWidth={2}
          />
        </Svg>
      </View>

      <View style={styles.controlsBar}>
        <ControlBtn
          label="◀"
          onPress={() => {
            soundManager.playPickup();
            setRunner((p) => moveLane(p, -1));
          }}
        />
        <ControlBtn
          label="▲ JUMP"
          onPress={() => {
            soundManager.playButton();
            setRunner((p) => triggerJump(p));
          }}
        />
        <ControlBtn
          label="▼ SLIDE"
          onPress={() => {
            soundManager.playUndo();
            setRunner((p) => triggerSlide(p));
          }}
        />
        <ControlBtn
          label="▶"
          onPress={() => {
            soundManager.playPickup();
            setRunner((p) => moveLane(p, 1));
          }}
        />
      </View>
    </View>
  );
};

const ControlBtn: React.FC<{ label: string; onPress: () => void }> = ({ label, onPress }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={({ pressed }) => [styles.ctrlBtn, pressed && styles.ctrlBtnPressed]}
  >
    <Text style={styles.ctrlText}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#140E36',
    padding: spacing.sm,
    gap: spacing.xs,
  },
  hud: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconBtn: {
    minWidth: 46,
    paddingHorizontal: spacing.sm,
  },
  scoreBox: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderRadius: radii.lg,
    paddingVertical: 4,
    paddingHorizontal: spacing.md,
    borderWidth: 1.5,
    borderColor: '#38BDF8',
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#38BDF8',
    letterSpacing: 1,
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  coinBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderRadius: radii.lg,
    paddingVertical: 4,
    paddingHorizontal: spacing.md,
    borderWidth: 1.5,
    borderColor: '#FFD166',
    alignItems: 'center',
  },
  coinText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFD166',
  },
  bestText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#CBD5E1',
  },
  stageWrap: {
    flex: 1,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(56, 189, 248, 0.45)',
  },
  controlsBar: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingTop: 2,
  },
  ctrlBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    borderWidth: 1.5,
    borderBottomWidth: 4,
    borderColor: '#38BDF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctrlBtnPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 2,
  },
  ctrlText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
