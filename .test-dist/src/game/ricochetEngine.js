"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BULLET_RADIUS = exports.BULLET_SPEED = exports.ARENA_H = exports.ARENA_W = void 0;
exports.createRicochetState = createRicochetState;
exports.fireBullet = fireBullet;
exports.stepRicochetState = stepRicochetState;
exports.computeAimPreview = computeAimPreview;
exports.ARENA_W = 360;
exports.ARENA_H = 480;
exports.BULLET_SPEED = 540; // logical units per second
exports.BULLET_RADIUS = 6;
function createRicochetState(level) {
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
function fireBullet(level, state, angleRad) {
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
            vx: Math.cos(angleRad) * exports.BULLET_SPEED,
            vy: Math.sin(angleRad) * exports.BULLET_SPEED,
            bouncesLeft: level.maxBounces,
            trail: [{ x: startX, y: startY }],
        },
    };
}
function reflectOffRect(x, y, prevX, prevY, vx, vy, r, rect) {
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
    }
    else if (wasAbove || wasBelow) {
        nextVy = -vy;
        nextY = wasAbove ? rect.y - r : rect.y + rect.h + r;
    }
    else {
        // Fallback based on shallowest penetration axis
        const penLeft = Math.abs(x - rect.x);
        const penRight = Math.abs(rect.x + rect.w - x);
        const penTop = Math.abs(y - rect.y);
        const penBottom = Math.abs(rect.y + rect.h - y);
        const minPen = Math.min(penLeft, penRight, penTop, penBottom);
        if (minPen === penLeft || minPen === penRight) {
            nextVx = -vx;
            nextX = minPen === penLeft ? rect.x - r : rect.x + rect.w + r;
        }
        else {
            nextVy = -vy;
            nextY = minPen === penTop ? rect.y - r : rect.y + rect.h + r;
        }
    }
    return { hit: true, x: nextX, y: nextY, vx: nextVx, vy: nextVy };
}
function stepRicochetState(level, state, dtSec) {
    const events = {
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
        if (x - exports.BULLET_RADIUS <= 0) {
            x = exports.BULLET_RADIUS;
            vx = Math.abs(vx);
            hitBoundary = true;
        }
        else if (x + exports.BULLET_RADIUS >= exports.ARENA_W) {
            x = exports.ARENA_W - exports.BULLET_RADIUS;
            vx = -Math.abs(vx);
            hitBoundary = true;
        }
        if (y - exports.BULLET_RADIUS <= 0) {
            y = exports.BULLET_RADIUS;
            vy = Math.abs(vy);
            hitBoundary = true;
        }
        else if (y + exports.BULLET_RADIUS >= exports.ARENA_H) {
            y = exports.ARENA_H - exports.BULLET_RADIUS;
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
            const res = reflectOffRect(x, y, prevX, prevY, vx, vy, exports.BULLET_RADIUS, wall);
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
            if (crate.exploded)
                continue;
            const closestX = Math.max(crate.x, Math.min(x, crate.x + crate.w));
            const closestY = Math.max(crate.y, Math.min(y, crate.y + crate.h));
            const dx = x - closestX;
            const dy = y - closestY;
            if (dx * dx + dy * dy <= exports.BULLET_RADIUS * exports.BULLET_RADIUS) {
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
            if (!t.alive)
                continue;
            const dist = Math.hypot(x - t.x, y - t.y);
            if (dist <= t.radius + exports.BULLET_RADIUS) {
                t.alive = false;
                events.hitTarget = true;
            }
        }
    }
    const lastTrail = trail[trail.length - 1];
    if (!lastTrail || Math.hypot(x - lastTrail.x, y - lastTrail.y) >= 8) {
        trail.push({ x, y });
        if (trail.length > 26)
            trail.shift();
    }
    const remainingTargets = targets.filter((t) => t.alive).length;
    let status = 'playing';
    if (remainingTargets === 0) {
        status = 'won';
        bulletAlive = false;
    }
    else if (!bulletAlive && state.ammoLeft <= 0) {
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
function computeAimPreview(level, angleRad, previewBounces = 2) {
    let x = level.shooter.x + Math.cos(angleRad) * 22;
    let y = level.shooter.y + Math.sin(angleRad) * 22;
    let vx = Math.cos(angleRad) * exports.BULLET_SPEED;
    let vy = Math.sin(angleRad) * exports.BULLET_SPEED;
    let bouncesLeft = Math.min(previewBounces, level.maxBounces);
    const points = [{ x, y }];
    const dt = 0.008;
    for (let step = 0; step < 140; step++) {
        const prevX = x;
        const prevY = y;
        x += vx * dt;
        y += vy * dt;
        let bounced = false;
        if (x - exports.BULLET_RADIUS <= 0) {
            x = exports.BULLET_RADIUS;
            vx = Math.abs(vx);
            bounced = true;
        }
        else if (x + exports.BULLET_RADIUS >= exports.ARENA_W) {
            x = exports.ARENA_W - exports.BULLET_RADIUS;
            vx = -Math.abs(vx);
            bounced = true;
        }
        if (y - exports.BULLET_RADIUS <= 0) {
            y = exports.BULLET_RADIUS;
            vy = Math.abs(vy);
            bounced = true;
        }
        else if (y + exports.BULLET_RADIUS >= exports.ARENA_H) {
            y = exports.ARENA_H - exports.BULLET_RADIUS;
            vy = -Math.abs(vy);
            bounced = true;
        }
        for (const wall of level.walls) {
            const res = reflectOffRect(x, y, prevX, prevY, vx, vy, exports.BULLET_RADIUS, wall);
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
            if (bouncesLeft <= 0)
                break;
            bouncesLeft--;
        }
        else if (step % 4 === 0) {
            points.push({ x, y });
        }
    }
    return points;
}
