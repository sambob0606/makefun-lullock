// The night itself: how dim the scene is and how quiet the sound is, and the
// soft generated tones that fade with it. One progress value, 0 to 1, drives
// both the picture and the sound so they always deepen together, smoothly.
import { DIM_FLOOR, GAIN_END, GAIN_START, SESSION_SECONDS } from './config.js';

export function createAmbience() {
  return {
    elapsed: 0,
    progress: 0,
    brightness: 1,
    gain: GAIN_START,
    audio: null,
    master: null,
    padGain: null,
  };
}

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

/**
 * Deepen the night one step. Progress blends time passing with rings
 * settling, eased so the change is slowest at the very start and end.
 */
export function stepAmbience(ambience, dt, settledFraction) {
  ambience.elapsed += dt;
  const byTime = clamp01(ambience.elapsed / SESSION_SECONDS);
  const target = clamp01(0.45 * byTime + 0.55 * settledFraction);
  // Ease toward the target: brightness can only fall, and never in a jump.
  ambience.progress += (target - ambience.progress) * Math.min(1, dt * 0.08);
  const eased = ambience.progress * ambience.progress * (3 - 2 * ambience.progress);
  ambience.brightness = 1 - (1 - DIM_FLOOR) * eased;
  ambience.gain = GAIN_START + (GAIN_END - GAIN_START) * eased;
  if (ambience.master) {
    ambience.master.gain.setTargetAtTime(ambience.gain, ambience.audio.currentTime, 1.2);
  }
  return ambience;
}

/** Start the soft pad. Called on the player's first gesture, as browsers ask. */
export function startSound(ambience) {
  if (ambience.audio) return true;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return false;
  const audio = new AudioCtor();
  const master = audio.createGain();
  master.gain.value = ambience.gain;
  master.connect(audio.destination);
  // A low, warm chord: root, fifth and a high soft third, all sine waves
  // breathing very slowly against each other through one shared gain.
  const padGain = audio.createGain();
  padGain.gain.value = 0.16;
  padGain.connect(master);
  for (const [frequency, level] of [[110, 0.5], [164.81, 0.32], [220, 0.22], [277.18, 0.1]]) {
    const osc = audio.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const voice = audio.createGain();
    voice.gain.value = level;
    osc.connect(voice).connect(padGain);
    osc.start();
  }
  const lfo = audio.createOscillator();
  lfo.frequency.value = 0.05;
  const lfoGain = audio.createGain();
  lfoGain.gain.value = 0.035;
  lfo.connect(lfoGain).connect(padGain.gain);
  lfo.start();
  ambience.audio = audio;
  ambience.master = master;
  ambience.padGain = padGain;
  return true;
}

/** One soft chime when a ring settles: a single sine note with a long tail. */
export function chime(ambience, ringIndex) {
  if (!ambience.audio) return;
  const audio = ambience.audio;
  const notes = [329.63, 392, 493.88];
  const osc = audio.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = notes[ringIndex % notes.length];
  const gain = audio.createGain();
  const now = audio.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.12, now + 0.4);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
  osc.connect(gain).connect(ambience.master);
  osc.start(now);
  osc.stop(now + 3.4);
}

/** The quieting, in words a tired player can read at a glance. */
export function quietLabel(progress) {
  if (progress < 0.2) return 'sound: soft';
  if (progress < 0.45) return 'sound: softer';
  if (progress < 0.7) return 'sound: quieter still';
  if (progress < 0.92) return 'sound: almost silent';
  return 'sound: silence';
}
