// Boot and the one slow loop. Input is read every frame, the puzzle and the
// night advance in fixed 1/60 s steps, and the renderer paints what is
// there. The session moves from a quiet beginning, through the turning,
// into the closing breathing cue, and then rests. Nothing is timed, scored
// or lost along the way.
//
// ?seed=N fixes the rings' starting offsets. ?shot=start|dim|breath stages
// that moment of a session instead of running the loop, paints it and sets
// window.__shotReady for a screenshot.
import { STEP, VIEW } from './config.js';
import { createPuzzle, ringAtDistance, selectNext, stepPuzzle } from './puzzle.js';
import { chime, createAmbience, startSound, stepAmbience } from './ambience.js';
import { beginBreath, createBreath, stepBreath } from './breath.js';
import { render, SCREEN_BEGIN, SCREEN_BREATHE, SCREEN_PLAY, SCREEN_REST } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('scene');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 1;

const session = {
  puzzle: createPuzzle(seed),
  ambience: createAmbience(),
  breath: createBreath(),
  screen: SCREEN_BEGIN,
  time: 0,
};

const keys = new Set();
let dragRing = -1;
let lastDragAngle = null;
let pendingDrag = null;

function announce(text) {
  if (status) status.textContent = text;
}

function begin() {
  if (session.screen !== SCREEN_BEGIN) return;
  session.screen = SCREEN_PLAY;
  startSound(session.ambience);
  announce('The wind-down begins. Turn each ring slowly until its moon rests at the top.');
}

function pointerAngle(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
  const cx = VIEW.width / 2;
  const cy = VIEW.height / 2 + 8;
  return { angle: Math.atan2(y - cy, x - cx), distance: Math.hypot(x - cx, y - cy) };
}

canvas.addEventListener('pointerdown', (event) => {
  begin();
  const { angle, distance } = pointerAngle(event);
  const ring = ringAtDistance(session.puzzle, distance);
  if (ring >= 0 && !session.puzzle.rings[ring].settled) {
    session.puzzle.selected = ring;
    dragRing = ring;
    lastDragAngle = angle;
    canvas.setPointerCapture(event.pointerId);
  }
});

canvas.addEventListener('pointermove', (event) => {
  if (dragRing < 0 || lastDragAngle === null) return;
  const { angle } = pointerAngle(event);
  let delta = angle - lastDragAngle;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  pendingDrag = (pendingDrag ?? 0) + delta;
  lastDragAngle = angle;
});

function endDrag() {
  dragRing = -1;
  lastDragAngle = null;
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

window.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    begin();
    event.preventDefault();
    return;
  }
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    begin();
    selectNext(session.puzzle, event.key === 'ArrowDown' ? 1 : -1);
    event.preventDefault();
    return;
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    begin();
    keys.add(event.key);
    event.preventDefault();
  }
});
window.addEventListener('keyup', (event) => keys.delete(event.key));

function step() {
  const turn = keys.has('ArrowRight') ? 1 : keys.has('ArrowLeft') ? -1 : 0;
  const settled = stepPuzzle(session.puzzle, STEP, turn, pendingDrag);
  pendingDrag = null;
  if (settled >= 0) {
    chime(session.ambience, settled);
    announce(session.puzzle.finished ? 'All three moons are resting.' : 'A moon is resting.');
  }
  const fraction = session.puzzle.settledCount / session.puzzle.rings.length;
  stepAmbience(session.ambience, STEP, fraction);
  session.time += STEP;
  if (session.puzzle.finished && session.screen === SCREEN_PLAY) {
    session.screen = SCREEN_BREATHE;
    beginBreath(session.breath);
    announce('Breathe along, slowly, to close the session.');
  }
  if (session.screen === SCREEN_BREATHE) {
    stepBreath(session.breath, STEP);
    if (session.breath.done) {
      session.screen = SCREEN_REST;
      announce('Good night.');
    }
  }
}

function paint() {
  render(ctx, session);
}

const shot = params.get('shot');
if (shot) {
  session.screen = stageShot(shot, session);
  paint();
  paint();
  window.__shotReady = true;
} else {
  let last = performance.now();
  let carry = 0;
  const frame = (now) => {
    carry += Math.min(0.25, (now - last) / 1000);
    last = now;
    while (carry >= STEP) {
      if (session.screen !== SCREEN_BEGIN) step();
      else {
        // Even before the first turn, the rings drift at their gentle pace.
        stepPuzzle(session.puzzle, STEP, 0, null);
        session.time += STEP;
      }
      carry -= STEP;
    }
    paint();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
