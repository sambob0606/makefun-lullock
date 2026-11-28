// The rotating puzzle itself: three rings, each with one moon, turning at a
// gentle pace. The player turns a ring by hand; when its moon rests near the
// top line the ring settles with a soft ease and stays. There is no way to
// lose: an unsettled ring simply keeps drifting, slowly, until it is turned
// home. Settled rings never unsettle.
import { DRAG_GAIN, HAND_SPEED, RINGS, SETTLE_EASE, SETTLE_TOLERANCE } from './config.js';

const TAU = Math.PI * 2;
// The moons rest at the top of the scene: angle -90 degrees.
export const REST_ANGLE = -Math.PI / 2;

function wrap(angle) {
  let a = angle % TAU;
  if (a > Math.PI) a -= TAU;
  if (a < -Math.PI) a += TAU;
  return a;
}

export function createPuzzle(seed = 1) {
  // A tiny deterministic generator so staged scenes and tests agree.
  let state = (seed >>> 0) || 1;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const rings = RINGS.map((ring, index) => ({
    ...ring,
    index,
    // Start each moon well away from rest, at its own unhurried offset.
    angle: REST_ANGLE + (1.1 + next() * 2.2) * (index % 2 === 0 ? 1 : -1),
    settled: false,
    settling: false,
  }));
  return {
    rings,
    selected: 0,
    settledCount: 0,
    finished: false,
    justSettled: -1,
  };
}

/** The ring whose band holds the pointer's distance from the centre, or -1. */
export function ringAtDistance(puzzle, distance) {
  for (const ring of puzzle.rings) {
    if (Math.abs(distance - ring.radius) <= ring.width / 2 + 14) return ring.index;
  }
  return -1;
}

/**
 * Advance the puzzle one fixed step. `turn` is -1, 0 or 1 from the keys;
 * `dragDelta` is the pointer's angular movement this step, or null.
 * Returns the index of a ring that settled this step, or -1.
 */
export function stepPuzzle(puzzle, dt, turn, dragDelta) {
  puzzle.justSettled = -1;
  for (const ring of puzzle.rings) {
    if (ring.settled) continue;
    if (ring.settling) {
      const gap = wrap(REST_ANGLE - ring.angle);
      ring.angle += gap * Math.min(1, SETTLE_EASE * dt);
      if (Math.abs(gap) < 0.0015) {
        ring.angle = REST_ANGLE;
        ring.settled = true;
        ring.settling = false;
        puzzle.settledCount += 1;
        puzzle.justSettled = ring.index;
        if (puzzle.settledCount === puzzle.rings.length) puzzle.finished = true;
      }
      continue;
    }
    ring.angle = wrap(ring.angle + ring.drift * dt);
    if (ring.index === puzzle.selected) {
      if (turn !== 0) ring.angle = wrap(ring.angle + turn * HAND_SPEED * dt);
      if (dragDelta !== null) ring.angle = wrap(ring.angle + dragDelta * DRAG_GAIN);
    }
    if (Math.abs(wrap(ring.angle - REST_ANGLE)) <= SETTLE_TOLERANCE) {
      ring.settling = true;
    }
  }
  return puzzle.justSettled;
}

/** Move the selection to the next ring that still needs turning. */
export function selectNext(puzzle, direction) {
  const count = puzzle.rings.length;
  for (let hop = 1; hop <= count; hop += 1) {
    const candidate = (puzzle.selected + direction * hop + count * hop) % count;
    if (!puzzle.rings[candidate].settled) {
      puzzle.selected = candidate;
      return;
    }
  }
}
