export type Lane = 0 | 1 | 2;

export type ObstacleKind = 'train' | 'barrier' | 'overhead';

export type RunnerEntity = {
  id: number;
  kind: ObstacleKind | 'coin';
  lane: Lane;
  /** Depth from player: 1.0 = horizon, 0.0 = player plane, < 0 = passed */
  z: number;
  collected?: boolean;
};

export type RunnerState = {
  status: 'running' | 'crashed';
  lane: Lane;
  /** Smoothly interpolated lane position 0..2 */
  visualLane: number;
  /** Vertical jump height 0..1 */
  jumpHeight: number;
  jumpVelocity: number;
  /** Remaining slide duration in seconds */
  slideTimer: number;
  speed: number;
  distance: number;
  coins: number;
  score: number;
  entities: RunnerEntity[];
  nextEntityId: number;
  spawnTimer: number;
  trackOffset: number;
};

export function createRunnerState(): RunnerState {
  return {
    status: 'running',
    lane: 1,
    visualLane: 1,
    jumpHeight: 0,
    jumpVelocity: 0,
    slideTimer: 0,
    speed: 0.42, // z-units per second
    distance: 0,
    coins: 0,
    score: 0,
    entities: [
      { id: 1, kind: 'coin', lane: 1, z: 0.55 },
      { id: 2, kind: 'coin', lane: 1, z: 0.68 },
      { id: 3, kind: 'coin', lane: 1, z: 0.81 },
      { id: 4, kind: 'barrier', lane: 0, z: 0.92 },
    ],
    nextEntityId: 5,
    spawnTimer: 0.6,
    trackOffset: 0,
  };
}

export function moveLane(state: RunnerState, delta: -1 | 1): RunnerState {
  if (state.status !== 'running') return state;
  const next = Math.max(0, Math.min(2, state.lane + delta)) as Lane;
  return { ...state, lane: next };
}

export function triggerJump(state: RunnerState): RunnerState {
  if (state.status !== 'running' || state.jumpHeight > 0.02) return state;
  return {
    ...state,
    jumpVelocity: 3.1,
    slideTimer: 0,
  };
}

export function triggerSlide(state: RunnerState): RunnerState {
  if (state.status !== 'running') return state;
  return {
    ...state,
    slideTimer: 0.62,
    jumpHeight: 0,
    jumpVelocity: 0,
  };
}

function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type RunnerStepEvents = {
  collectedCoin: boolean;
  crashed: boolean;
};

export function stepRunnerState(
  state: RunnerState,
  dtSec: number
): { state: RunnerState; events: RunnerStepEvents } {
  if (state.status !== 'running') {
    return { state, events: { collectedCoin: false, crashed: false } };
  }

  const dt = Math.min(dtSec, 0.05);
  const events: RunnerStepEvents = { collectedCoin: false, crashed: false };

  // Smooth lane interpolation
  const laneDiff = state.lane - state.visualLane;
  const visualLane =
    Math.abs(laneDiff) < 0.02 ? state.lane : state.visualLane + laneDiff * Math.min(1, dt * 16);

  // Jump physics
  let jumpHeight = state.jumpHeight;
  let jumpVelocity = state.jumpVelocity;
  if (jumpHeight > 0 || jumpVelocity > 0) {
    jumpHeight += jumpVelocity * dt;
    jumpVelocity -= 9.5 * dt;
    if (jumpHeight <= 0) {
      jumpHeight = 0;
      jumpVelocity = 0;
    }
  }

  const slideTimer = Math.max(0, state.slideTimer - dt);

  // Speed ramps up gradually
  const speed = Math.min(0.95, state.speed + dt * 0.008);
  const distance = state.distance + speed * dt * 120;
  const trackOffset = (state.trackOffset + speed * dt * 4.5) % 1;

  let coins = state.coins;
  let crashed = false;

  const updatedEntities: RunnerEntity[] = [];
  for (const ent of state.entities) {
    const nextZ = ent.z - speed * dt;
    if (nextZ < -0.15) continue;

    // Collision check near player plane (z between -0.04 and 0.07)
    const inPlayerZ = nextZ <= 0.07 && nextZ >= -0.04;
    const sameLane = Math.abs(visualLane - ent.lane) < 0.42;

    if (inPlayerZ && sameLane) {
      if (ent.kind === 'coin' && !ent.collected) {
        coins += 1;
        events.collectedCoin = true;
        continue; // Remove collected coin
      }
      if (ent.kind === 'train') {
        crashed = true;
      } else if (ent.kind === 'barrier' && jumpHeight < 0.32) {
        crashed = true;
      } else if (ent.kind === 'overhead' && slideTimer <= 0) {
        crashed = true;
      }
    }

    updatedEntities.push({ ...ent, z: nextZ });
  }

  // Spawn new waves
  let spawnTimer = state.spawnTimer - dt;
  let nextId = state.nextEntityId;
  if (spawnTimer <= 0 && !crashed) {
    const rng = createRng(Math.floor(distance * 31 + nextId * 97));
    const safeLane = Math.floor(rng() * 3) as Lane;
    const patternRoll = rng();

    // Put a line of 3 coins in the safe lane
    for (let c = 0; c < 3; c++) {
      updatedEntities.push({
        id: nextId++,
        kind: 'coin',
        lane: safeLane,
        z: 1.0 + c * 0.09,
      });
    }

    // Place obstacles in 1 or 2 of the other lanes
    const otherLanes = ([0, 1, 2] as Lane[]).filter((l) => l !== safeLane);
    const firstObsLane = otherLanes[Math.floor(rng() * otherLanes.length)];
    const obsKind: ObstacleKind =
      patternRoll < 0.4 ? 'train' : patternRoll < 0.72 ? 'barrier' : 'overhead';
    updatedEntities.push({
      id: nextId++,
      kind: obsKind,
      lane: firstObsLane,
      z: 1.02,
    });

    if (speed > 0.55 && rng() < 0.55) {
      const secondLane = otherLanes.find((l) => l !== firstObsLane);
      if (secondLane !== undefined) {
        updatedEntities.push({
          id: nextId++,
          kind: rng() < 0.5 ? 'train' : 'barrier',
          lane: secondLane,
          z: 1.08,
        });
      }
    }

    spawnTimer = Math.max(0.65, 1.35 - (speed - 0.42) * 0.9);
  }

  const score = Math.floor(distance) + coins * 10;

  if (crashed) {
    events.crashed = true;
  }

  return {
    events,
    state: {
      ...state,
      status: crashed ? 'crashed' : 'running',
      visualLane,
      jumpHeight,
      jumpVelocity,
      slideTimer,
      speed,
      distance,
      coins,
      score,
      entities: updatedEntities,
      nextEntityId: nextId,
      spawnTimer,
      trackOffset,
    },
  };
}
