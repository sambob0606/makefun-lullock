// Lullock's fixed numbers: the view, the rings, and how slowly everything moves.
// Nothing here hurries. A full turn of a ring by hand takes the better part of a
// minute, the night takes minutes to dim, and the closing breaths are slower
// than a resting adult's.

export const VIEW = { width: 1280, height: 720 };

// Three rings, outermost first. Each carries one small moon; the puzzle is to
// turn the rings until the three moons rest in one quiet line at the top.
export const RINGS = [
  { radius: 238, width: 34, drift: 0.0042, hue: '#8fa3d9' },
  { radius: 182, width: 30, drift: -0.0031, hue: '#a7b8e4' },
  { radius: 130, width: 26, drift: 0.0023, hue: '#c3cfef' },
];

// How close a moon must rest to the top line for its ring to settle, in radians.
export const SETTLE_TOLERANCE = 0.055;
// A settled ring eases the last of the way itself, this gently, per second.
export const SETTLE_EASE = 0.55;
// Hand speed: radians per second while a key is held. Deliberately slow.
export const HAND_SPEED = 0.16;
// Pointer drag turns a ring at this fraction of the pointer's own angle.
export const DRAG_GAIN = 0.55;

// The session's dimming runs on two slow clocks at once: the minutes passing,
// and the rings settling. Either way it never jumps.
export const SESSION_SECONDS = 300; // five unhurried minutes to full dim
export const DIM_FLOOR = 0.16; // the night never goes fully black
export const GAIN_START = 0.5;
export const GAIN_END = 0.05;

// The closing breathing cue: three breaths, in for four counts, out for six.
export const BREATHS = 3;
export const BREATH_IN_SECONDS = 4.2;
export const BREATH_OUT_SECONDS = 6.3;

export const STEP = 1 / 60;
