// The closing breathing cue. When the last ring settles, the puzzle gives
// way to three slow breaths: a soft circle that swells while the player
// breathes in and settles while they breathe out, each out-breath longer
// than the in-breath, the way a wind-down asks. Then stillness.
import { BREATH_IN_SECONDS, BREATH_OUT_SECONDS, BREATHS } from './config.js';

export const BREATH_TOTAL = BREATHS * (BREATH_IN_SECONDS + BREATH_OUT_SECONDS);

export function createBreath() {
  return { active: false, elapsed: 0, done: false, scale: 0.72, phase: 'in', count: 1 };
}

export function beginBreath(breath) {
  breath.active = true;
  breath.elapsed = 0;
  breath.done = false;
  return breath;
}

function easeInOut(t) {
  return t * t * (3 - 2 * t);
}

/** Advance the cue one step; scale 0.72 (empty) to 1 (full), eased both ways. */
export function stepBreath(breath, dt) {
  if (!breath.active || breath.done) return breath;
  breath.elapsed += dt;
  if (breath.elapsed >= BREATH_TOTAL) {
    breath.done = true;
    breath.scale = 0.72;
    breath.phase = 'rest';
    return breath;
  }
  const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
  const inCycle = breath.elapsed % cycle;
  breath.count = Math.floor(breath.elapsed / cycle) + 1;
  if (inCycle < BREATH_IN_SECONDS) {
    breath.phase = 'in';
    breath.scale = 0.72 + 0.28 * easeInOut(inCycle / BREATH_IN_SECONDS);
  } else {
    breath.phase = 'out';
    breath.scale = 1 - 0.28 * easeInOut((inCycle - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS);
  }
  return breath;
}

export function breathLabel(breath) {
  if (breath.done) return 'Good night.';
  if (breath.phase === 'in') return 'breathe in…';
  if (breath.phase === 'out') return 'breathe out…';
  return '';
}
