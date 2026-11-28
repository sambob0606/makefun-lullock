// Painting the night: a low-contrast dusk sky that deepens as the session
// goes, stars that arrive with the dark, the three rings with their moons,
// and, at the end, the breathing circle. Every colour is dimmed by the
// ambience brightness so the whole scene darkens as one, smoothly.
import { VIEW } from './config.js';
import { REST_ANGLE } from './puzzle.js';
import { breathLabel } from './breath.js';
import { quietLabel } from './ambience.js';

export const SCREEN_BEGIN = 'begin';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHE = 'breathe';
export const SCREEN_REST = 'rest';

function mix(a, b, t) {
  return Math.round(a + (b - a) * t);
}

function skyColour(brightness) {
  // Dusk indigo at the start, deep night at the end, never pure black.
  const t = 1 - brightness;
  const top = `rgb(${mix(43, 10, t)}, ${mix(52, 13, t)}, ${mix(92, 30, t)})`;
  const bottom = `rgb(${mix(74, 18, t)}, ${mix(70, 20, t)}, ${mix(112, 44, t)})`;
  return { top, bottom };
}

// Stars are placed once, deterministically, and fade in as brightness falls.
const STARS = (() => {
  let state = 20261128;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  return Array.from({ length: 140 }, () => ({
    x: next() * VIEW.width,
    y: next() * VIEW.height * 0.82,
    r: 0.7 + next() * 1.6,
    twinkle: next() * Math.PI * 2,
  }));
})();

function drawStars(ctx, brightness, time) {
  const alpha = Math.max(0, (0.92 - brightness) * 1.5);
  if (alpha <= 0) return;
  ctx.save();
  for (const star of STARS) {
    const twinkle = 0.75 + 0.25 * Math.sin(time * 0.4 + star.twinkle);
    ctx.globalAlpha = Math.min(0.9, alpha * twinkle);
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRing(ctx, ring, cx, cy, selected, brightness) {
  const dim = 0.35 + 0.65 * brightness;
  ctx.save();
  ctx.globalAlpha = dim;
  ctx.lineWidth = ring.width;
  ctx.strokeStyle = ring.hue;
  ctx.beginPath();
  ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2);
  ctx.stroke();
  // Soft tick marks around the ring, turning with it, so the slow turn reads.
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(230, 236, 255, 0.5)';
  for (let i = 0; i < 24; i += 1) {
    const a = ring.angle + (i / 24) * Math.PI * 2;
    const inner = ring.radius - ring.width / 2 + 3;
    const outer = ring.radius + ring.width / 2 - 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    ctx.stroke();
  }
  // The moon: a pale disc with a soft halo, brighter once settled.
  const mx = cx + Math.cos(ring.angle) * ring.radius;
  const my = cy + Math.sin(ring.angle) * ring.radius;
  const halo = ctx.createRadialGradient(mx, my, 2, mx, my, 34);
  halo.addColorStop(0, ring.settled ? 'rgba(255, 244, 200, 0.55)' : 'rgba(240, 244, 255, 0.35)');
  halo.addColorStop(1, 'rgba(240, 244, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(mx, my, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ring.settled ? '#fdf3cf' : '#eef1ff';
  ctx.beginPath();
  ctx.arc(mx, my, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120, 130, 180, 0.35)';
  ctx.beginPath();
  ctx.arc(mx + 4, my - 3, 8, 0, Math.PI * 2);
  ctx.fill();
  if (selected && !ring.settled) {
    ctx.strokeStyle = 'rgba(255, 244, 200, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, ring.radius + ring.width / 2 + 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRestLine(ctx, cx, cy, brightness) {
  // A faint thread at the top where the moons come to rest together.
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.35 * brightness;
  ctx.strokeStyle = '#ffeec2';
  ctx.lineWidth = 2;
  ctx.setLineDash([2, 7]);
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(REST_ANGLE) * 96, cy + Math.sin(REST_ANGLE) * 96);
  ctx.lineTo(cx + Math.cos(REST_ANGLE) * 300, cy + Math.sin(REST_ANGLE) * 300);
  ctx.stroke();
  ctx.restore();
}

function drawText(ctx, text, x, y, size, alpha, colour = '#e8ecff') {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.font = `${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawBreath(ctx, breath, brightness) {
  const cx = VIEW.width / 2;
  const cy = VIEW.height / 2 - 20;
  const radius = 150 * breath.scale;
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, radius * 1.9);
  glow.addColorStop(0, 'rgba(214, 226, 255, 0.30)');
  glow.addColorStop(1, 'rgba(214, 226, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.35 + 0.4 * brightness;
  ctx.strokeStyle = '#dbe4ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  drawText(ctx, breathLabel(breath), cx, cy + radius + 64, 34, 0.85);
  if (!breath.done) {
    drawText(ctx, `breath ${breath.count} of 3`, cx, cy + radius + 102, 19, 0.5);
  }
}

/** Paint one frame of the session. */
export function render(ctx, view) {
  const { puzzle, ambience, breath, screen, time } = view;
  const { top, bottom } = skyColour(ambience.brightness);
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawStars(ctx, ambience.brightness, time);

  const cx = VIEW.width / 2;
  const cy = VIEW.height / 2 + 8;

  if (screen === SCREEN_BREATHE || screen === SCREEN_REST) {
    drawBreath(ctx, breath, ambience.brightness);
    drawText(ctx, 'Lullock', cx, 74, 30, 0.4);
    return;
  }

  drawRestLine(ctx, cx, cy, ambience.brightness);
  for (const ring of puzzle.rings) {
    drawRing(ctx, ring, cx, cy, ring.index === puzzle.selected, ambience.brightness);
  }
  // The still centre the rings turn around.
  ctx.save();
  ctx.globalAlpha = 0.5 + 0.3 * ambience.brightness;
  ctx.fillStyle = '#f4eedd';
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawText(ctx, 'Lullock', cx, 46, 40, 0.9);
  drawText(ctx, 'a bedtime puzzle that dims you to sleep', cx, 74, 19, 0.6);

  if (screen === SCREEN_BEGIN) {
    drawText(ctx, 'Turn each ring, slowly, until its moon rests at the top.', cx, VIEW.height - 118, 22, 0.9);
    drawText(ctx, 'Drag a ring, or choose one with ↑ ↓ and turn with ← →.  Press Enter to begin.', cx, VIEW.height - 84, 19, 0.7);
    drawText(ctx, 'There is no score and no hurry. The night will dim and quiet as you go.', cx, VIEW.height - 54, 18, 0.55);
    return;
  }

  const settled = puzzle.settledCount;
  const resting = settled === 0 ? 'no moons resting yet' : settled === 1 ? 'one moon resting' : 'two moons resting';
  drawText(ctx, resting, cx, VIEW.height - 88, 21, 0.75);
  drawText(ctx, quietLabel(ambience.progress), cx, VIEW.height - 58, 18, 0.55);
  drawText(ctx, 'drag a ring · ↑ ↓ choose · ← → turn slowly', cx, VIEW.height - 30, 16, 0.4);
}
