// The staged scenes behind ?shot=start|dim|breath. Each one runs the real
// puzzle and ambience rules forward to that moment of a session, so a
// screenshot shows the session as it truly goes: bright at the first turn,
// dimmed and quieted with moons resting, and the closing breathing cue.
import { STEP } from './config.js';
import { stepAmbience } from './ambience.js';
import { REST_ANGLE, stepPuzzle } from './puzzle.js';
import { beginBreath, stepBreath } from './breath.js';
import { SCREEN_BEGIN, SCREEN_BREATHE, SCREEN_PLAY } from './render.js';

function runSeconds(session, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    stepPuzzle(session.puzzle, STEP, 0, null);
    const fraction = session.puzzle.settledCount / session.puzzle.rings.length;
    stepAmbience(session.ambience, STEP, fraction);
    session.time += STEP;
  }
}

/** Set `session` to the named scene and return the screen to paint. */
export function stageShot(name, session) {
  if (name === 'dim') {
    // Two moons turned home by hand, the third part-way there, minutes in.
    session.puzzle.rings[0].angle = REST_ANGLE + 0.02;
    session.puzzle.rings[1].angle = REST_ANGLE - 0.03;
    session.puzzle.rings[2].angle = REST_ANGLE + 0.9;
    session.puzzle.selected = 2;
    runSeconds(session, 210);
    return SCREEN_PLAY;
  }
  if (name === 'breath') {
    for (const ring of session.puzzle.rings) ring.angle = REST_ANGLE + 0.01;
    runSeconds(session, 280);
    beginBreath(session.breath);
    // Midway through the first slow out-breath.
    const steps = Math.round(7.5 / STEP);
    for (let i = 0; i < steps; i += 1) stepBreath(session.breath, STEP);
    return SCREEN_BREATHE;
  }
  runSeconds(session, 6);
  return SCREEN_BEGIN;
}
