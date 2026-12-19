export const ARENA_W = 360;
export const ARENA_H = 480;
export const BULLET_SPEED = 540; // logical units per second
export const BULLET_RADIUS = 6;

export type WallRect = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export type TargetEntity = {
  id: string;
  x: number;
  y: number;
  radius: number;
  alive: boolean;
};

export type CrateEntity = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  blastRadius: number;
  exploded: boolean;
};

export type RicochetLevel = {
  id: number;
  title: string;
  hintText: string;
  shooter: { x: number; y: number };
  ammo: number;
  maxBounces: number;
  walls: WallRect[];
  targets: Omit<TargetEntity, 'alive'>[];
  crates?: Omit<CrateEntity, 'exploded'>[];
};

export type ActiveBullet = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  bouncesLeft: number;
  trail: { x: number; y: number }[];
};

export type RicochetGameState = {
  levelId: number;
  ammoLeft: number;
  shotsFired: number;
  targets: TargetEntity[];
  crates: CrateEntity[];
  bullet: ActiveBullet | null;
  status: 'playing' | 'won' | 'lost';
};

export function createRicochetState(level: RicochetLevel): RicochetGameState {
  return {
    levelId: level.id,
    ammoLeft: level.ammo,
    shotsFired: 0,
    targets: level.targets.map((t) => ({ ...t, alive: true })),
    crates: (level.crates ?? []).map((c) => ({ ...c, exploded: false })),
    bullet: null,
    status: 'playing',
  };
}

export function fireBullet(
  level: RicochetLevel,
  state: RicochetGameState,
  angleRad: number
): RicochetGameState {
  if (state.status !== 'playing' || state.bullet !== null || state.ammoLeft <= 0) {
    return state;
  }

  const startX = level.shooter.x + Math.cos(angleRad) * 22;
  const startY = level.shooter.y + Math.sin(angleRad) * 22;

  return {
    ...state,
    ammoLeft: state.ammoLeft - 1,
    shotsFired: state.shotsFired + 1,
    bullet: {
      x: startX,
      y: startY,
      vx: Math.cos(angleRad) * BULLET_SPEED,
      vy: Math.sin(angleRad) * BULLET_SPEED,
      bouncesLeft: level.maxBounces,
      trail: [{ x: startX, y: startY }],
    },
  };
}

function reflectOffRect(
  x: number,
  y: number,
  prevX: number,
  prevY: number,
  vx: number,
  vy: number,
  r: number,
  rect: WallRect
): { hit: boolean; x: number; y: number; vx: number; vy: number } {
  const closestX = Math.max(rect.x, Math.min(x, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(y, rect.y + rect.h));
  const dx = x - closestX;
  const dy = y - closestY;

  if (dx * dx + dy * dy > r * r) {
    return { hit: false, x, y, vx, vy };
  }

  // Determine which face was crossed using previous position
  const wasLeft = prevX + r <= rect.x + 2;
  const wasRight = prevX - r >= rect.x + rect.w - 2;
  const wasAbove = prevY + r <= rect.y + 2;
  const wasBelow = prevY - r >= rect.y + rect.h - 2;

  let nextVx = vx;
  let nextVy = vy;
  let nextX = x;
  let nextY = y;

  if (wasLeft || wasRight) {
    nextVx = -vx;
    nextX = wasLeft ? rect.x - r : rect.x + rect.w + r;
  } else if (wasAbove || wasBelow) {
    nextVy = -vy;
    nextY = wasAbove ? rect.y - r : rect.y + rect.h + r;
  } else {
    // Fallback based on shallowest penetration axis
    const penLeft = Math.abs(x - rect.x);
    const penRight = Math.abs(rect.x + rect.w - x);
    const penTop = Math.abs(y - rect.y);
    const penBottom = Math.abs(rect.y + rect.h - y);
    const minPen = Math.min(penLeft, penRight, penTop, penBottom);
    if (minPen === penLeft || minPen === penRight) {
      nextVx = -vx;
      nextX = minPen === penLeft ? rect.x - r : rect.x + rect.w + r;
    } else {
      nextVy = -vy;
      nextY = minPen === penTop ? rect.y - r : rect.y + rect.h + r;
    }
  }

  return { hit: true, x: nextX, y: nextY, vx: nextVx, vy: nextVy };
}

export type StepEvents = {
  bounced: boolean;
  hitTarget: boolean;
  explodedCrate: boolean;
};

export function stepRicochetState(
  level: RicochetLevel,
  state: RicochetGameState,
  dtSec: number
): { state: RicochetGameState; events: StepEvents } {
  const events: StepEvents = {
    bounced: false,
    hitTarget: false,
    explodedCrate: false,
  };

  if (!state.bullet || state.status !== 'playing') {
    return { state, events };
  }

  const substeps = 5;
  const subDt = Math.min(dtSec, 0.05) / substeps;

  let { x, y, vx, vy, bouncesLeft } = state.bullet;
  const trail = [...state.bullet.trail];
  const targets = state.targets.map((t) => ({ ...t }));
  const crates = state.crates.map((c) => ({ ...c }));
  let bulletAlive = true;

  for (let s = 0; s < substeps && bulletAlive; s++) {
    const prevX = x;
    const prevY = y;
    x += vx * subDt;
    y += vy * subDt;

    // Outer arena bounds
    let hitBoundary = false;
    if (x - BULLET_RADIUS <= 0) {
      x = BULLET_RADIUS;
      vx = Math.abs(vx);
      hitBoundary = true;
    } else if (x + BULLET_RADIUS >= ARENA_W) {
      x = ARENA_W - BULLET_RADIUS;
      vx = -Math.abs(vx);
      hitBoundary = true;
    }

    if (y - BULLET_RADIUS <= 0) {
      y = BULLET_RADIUS;
      vy = Math.abs(vy);
      hitBoundary = true;
    } else if (y + BULLET_RADIUS >= ARENA_H) {
      y = ARENA_H - BULLET_RADIUS;
      vy = -Math.abs(vy);
      hitBoundary = true;
    }

    if (hitBoundary) {
      events.bounced = true;
      if (bouncesLeft <= 0) {
        bulletAlive = false;
        break;
      }
      bouncesLeft--;
    }

    // Internal walls
    for (const wall of level.walls) {
      const res = reflectOffRect(x, y, prevX, prevY, vx, vy, BULLET_RADIUS, wall);
      if (res.hit) {
        x = res.x;
        y = res.y;
        vx = res.vx;
        vy = res.vy;
        events.bounced = true;
        if (bouncesLeft <= 0) {
          bulletAlive = false;
          break;
        }
        bouncesLeft--;
      }
    }

    // Explosive crates
    for (const crate of crates) {
      if (crate.exploded) continue;
      const closestX = Math.max(crate.x, Math.min(x, crate.x + crate.w));
      const closestY = Math.max(crate.y, Math.min(y, crate.y + crate.h));
      const dx = x - closestX;
      const dy = y - closestY;
      if (dx * dx + dy * dy <= BULLET_RADIUS * BULLET_RADIUS) {
        crate.exploded = true;
        events.explodedCrate = true;
        const cx = crate.x + crate.w / 2;
        const cy = crate.y + crate.h / 2;
        for (const t of targets) {
          if (t.alive && Math.hypot(t.x - cx, t.y - cy) <= crate.blastRadius) {
            t.alive = false;
            events.hitTarget = true;
          }
        }
      }
    }

    // Targets (bullet pierces through targets like Stupid Zombies!)
    for (const t of targets) {
      if (!t.alive) continue;
      const dist = Math.hypot(x - t.x, y - t.y);
      if (dist <= t.radius + BULLET_RADIUS) {
        t.alive = false;
        events.hitTarget = true;
      }
    }
  }

  const lastTrail = trail[trail.length - 1];
  if (!lastTrail || Math.hypot(x - lastTrail.x, y - lastTrail.y) >= 8) {
    trail.push({ x, y });
    if (trail.length > 26) trail.shift();
  }

  const remainingTargets = targets.filter((t) => t.alive).length;
  let status: RicochetGameState['status'] = 'playing';
  if (remainingTargets === 0) {
    status = 'won';
    bulletAlive = false;
  } else if (!bulletAlive && state.ammoLeft <= 0) {
    status = 'lost';
  }

  return {
    events,
    state: {
      ...state,
      targets,
      crates,
      bullet: bulletAlive ? { x, y, vx, vy, bouncesLeft, trail } : null,
      status,
    },
  };
}

/**
 * Computes a preview trajectory polyline for the dotted aim laser.
 */
export function computeAimPreview(
  level: RicochetLevel,
  angleRad: number,
  previewBounces = 2
): { x: number; y: number }[] {
  let x = level.shooter.x + Math.cos(angleRad) * 22;
  let y = level.shooter.y + Math.sin(angleRad) * 22;
  let vx = Math.cos(angleRad) * BULLET_SPEED;
  let vy = Math.sin(angleRad) * BULLET_SPEED;
  let bouncesLeft = Math.min(previewBounces, level.maxBounces);

  const points: { x: number; y: number }[] = [{ x, y }];
  const dt = 0.008;

  for (let step = 0; step < 140; step++) {
    const prevX = x;
    const prevY = y;
    x += vx * dt;
    y += vy * dt;

    let bounced = false;
    if (x - BULLET_RADIUS <= 0) {
      x = BULLET_RADIUS;
      vx = Math.abs(vx);
      bounced = true;
    } else if (x + BULLET_RADIUS >= ARENA_W) {
      x = ARENA_W - BULLET_RADIUS;
      vx = -Math.abs(vx);
      bounced = true;
    }
    if (y - BULLET_RADIUS <= 0) {
      y = BULLET_RADIUS;
      vy = Math.abs(vy);
      bounced = true;
    } else if (y + BULLET_RADIUS >= ARENA_H) {
      y = ARENA_H - BULLET_RADIUS;
      vy = -Math.abs(vy);
      bounced = true;
    }

    for (const wall of level.walls) {
      const res = reflectOffRect(x, y, prevX, prevY, vx, vy, BULLET_RADIUS, wall);
      if (res.hit) {
        x = res.x;
        y = res.y;
        vx = res.vx;
        vy = res.vy;
        bounced = true;
      }
    }

    if (bounced) {
      points.push({ x, y });
      if (bouncesLeft <= 0) break;
      bouncesLeft--;
    } else if (step % 4 === 0) {
      points.push({ x, y });
    }
  }

  return points;
}
