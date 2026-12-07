#!/usr/bin/env node
/**
 * Generates the launch film's soundtrack as WAV files.
 *
 * Why synthesise instead of buying a stock track:
 *   1. No licence risk. A "royalty-free" label does not automatically
 *      permit paid advertising use, and the film is destined for YouTube
 *      and Meta ads.
 *   2. The result is deterministic, so CI renders are byte-identical.
 *   3. No binary blobs in git history. Run this script, get the audio.
 *
 * Zero dependencies: writes PCM WAV headers by hand.
 *
 * Usage:  node scripts/generate-audio.mjs
 * Output: public/audio/*.wav
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "public", "audio");

const SAMPLE_RATE = 48000;
const CHANNELS = 2;
const BIT_DEPTH = 16;

/* ------------------------------------------------------------------ *
 * WAV writer
 * ------------------------------------------------------------------ */

function writeWav(filename, samples) {
  const frameCount = samples.length / CHANNELS;
  const byteRate = (SAMPLE_RATE * CHANNELS * BIT_DEPTH) / 8;
  const blockAlign = (CHANNELS * BIT_DEPTH) / 8;
  const dataSize = frameCount * blockAlign;

  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(CHANNELS, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(BIT_DEPTH, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, filename), buffer);
  const seconds = (frameCount / SAMPLE_RATE).toFixed(2);
  console.log(`  wrote ${filename}  (${seconds}s, ${(dataSize / 1024 / 1024).toFixed(2)} MB)`);
}

/* ------------------------------------------------------------------ *
 * Synth helpers
 * ------------------------------------------------------------------ */

const sine = (t, freq) => Math.sin(2 * Math.PI * freq * t);
const triangle = (t, freq) => {
  const phase = (t * freq) % 1;
  return 4 * Math.abs(phase - 0.5) - 1;
};
const saw = (t, freq) => 2 * ((t * freq) % 1) - 1;

/** Exponential decay envelope. */
const decay = (t, rate) => Math.exp(-t * rate);

/** Attack-decay envelope with a soft knee. */
const ad = (t, attack, rate) => {
  if (t < attack) return t / attack;
  return Math.exp(-(t - attack) * rate);
};

/** One-pole low-pass, applied in place over a mono buffer. */
function lowpass(buf, cutoffHz) {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / SAMPLE_RATE;
  const alpha = dt / (rc + dt);
  let prev = 0;
  for (let i = 0; i < buf.length; i++) {
    prev = prev + alpha * (buf[i] - prev);
    buf[i] = prev;
  }
  return buf;
}

/** Interleave a mono buffer into stereo with a slight width offset. */
function toStereo(mono, width = 0.0) {
  const out = new Float32Array(mono.length * 2);
  const offset = Math.round(width * SAMPLE_RATE);
  for (let i = 0; i < mono.length; i++) {
    const left = mono[i];
    const right = offset > 0 && i >= offset ? mono[i - offset] : mono[i];
    out[i * 2] = left;
    out[i * 2 + 1] = right;
  }
  return out;
}

/* ------------------------------------------------------------------ *
 * 1. Music bed
 *
 * 50 seconds, covers the 48s master with headroom. Light modern
 * electronic: a warm filtered pad, a soft four-on-the-floor pulse and a
 * gentle arpeggio that opens up at the reveal.
 *
 * Progression (A minor family, calm and optimistic):
 *   bars 1-2  Am   (A2 C4 E4)
 *   bars 3-4  F    (F2 A3 C4)
 *   bars 5-6  C    (C3 E4 G4)
 *   bars 7-8  G    (G2 B3 D4)
 * ------------------------------------------------------------------ */

function generateMusicBed() {
  const durationSeconds = 50;
  const n = SAMPLE_RATE * durationSeconds;
  const bpm = 100;
  const beat = 60 / bpm;
  const bar = beat * 4;

  const CHORDS = [
    [110.0, 261.63, 329.63],  // Am
    [87.31, 220.0, 261.63],   // F
    [130.81, 329.63, 392.0],  // C
    [98.0, 246.94, 293.66],   // G
  ];

  const pad = new Float32Array(n);
  const arp = new Float32Array(n);
  const drums = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;

    // --- Pad -------------------------------------------------------
    const chordIndex = Math.floor(t / (bar * 2)) % CHORDS.length;
    const chord = CHORDS[chordIndex];
    // Smooth crossfade between chords so changes never click.
    const inChord = (t % (bar * 2)) / (bar * 2);
    const chordEnv = Math.min(1, inChord * 8) * Math.min(1, (1 - inChord) * 8);

    let padSample = 0;
    padSample += triangle(t, chord[0]) * 0.34;
    padSample += sine(t, chord[1]) * 0.2;
    padSample += sine(t, chord[2]) * 0.16;
    // Slow detune for width.
    padSample += sine(t, chord[1] * 1.004) * 0.08;
    pad[i] = padSample * chordEnv;

    // --- Arpeggio (enters at the brand reveal, ~5s) ----------------
    if (t > 4.6) {
      const step = Math.floor(t / (beat / 2));
      const note = chord[(step % 3)] * 2;
      const noteT = t % (beat / 2);
      const amp = Math.min(1, (t - 4.6) / 2.5) * 0.14;
      arp[i] = sine(noteT, note) * decay(noteT, 16) * amp;
    }

    // --- Drums -----------------------------------------------------
    const beatPhase = t % beat;
    const beatIndex = Math.floor(t / beat);

    // Kick: softens during the hook, full from the reveal onward.
    const kickGain = t < 4.6 ? 0.22 : 0.5;
    const kickFreq = 120 * decay(beatPhase, 34) + 42;
    drums[i] += sine(beatPhase, kickFreq) * decay(beatPhase, 24) * kickGain;

    // Hat on off-beats, only after the reveal.
    if (t > 4.6) {
      const hatPhase = (t + beat / 2) % beat;
      if (hatPhase < 0.07) {
        // Deterministic pseudo-noise, so CI renders match byte for byte.
        const noise = Math.sin(i * 12.9898) * 43758.5453;
        drums[i] += (noise - Math.floor(noise) - 0.5) * decay(hatPhase, 90) * 0.09;
      }
    }

    // Soft snare accent every other bar from 9s.
    if (t > 9 && beatIndex % 4 === 2) {
      const noise = Math.sin(i * 78.233) * 12345.6789;
      drums[i] += (noise - Math.floor(noise) - 0.5) * decay(beatPhase, 28) * 0.12;
    }
  }

  lowpass(pad, 900);
  lowpass(drums, 7000);

  const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    // Master fade in and out.
    const fade = Math.min(1, t / 1.4) * Math.min(1, (durationSeconds - t) / 2.0);
    // Lift at the outcome beat so the CTA feels resolved.
    const lift = t > 30 ? 1.1 : 1.0;
    mono[i] = (pad[i] * 0.52 + arp[i] + drums[i] * 0.42) * fade * lift * 0.58;
    // Gentle soft clip.
    mono[i] = Math.tanh(mono[i] * 1.2) * 0.85;
  }

  writeWav("samyoj-launch-bed.wav", toStereo(mono, 0.012));
}

/* ------------------------------------------------------------------ *
 * 2. Sound effects
 * ------------------------------------------------------------------ */

function generateMessage() {
  // Two-tone WhatsApp-style notification, but deliberately not a copy of
  // any platform's real alert sound.
  const duration = 0.5;
  const n = Math.round(SAMPLE_RATE * duration);
  const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    let s = 0;
    s += sine(t, 880) * ad(t, 0.004, 22) * 0.5;
    if (t > 0.08) s += sine(t - 0.08, 1174.66) * ad(t - 0.08, 0.004, 18) * 0.42;
    mono[i] = s * 0.6;
  }
  writeWav("sfx-message.wav", toStereo(mono));
}

function generateReveal() {
  // Rising tonal hit for the logo and the end card.
  const duration = 1.5;
  const n = Math.round(SAMPLE_RATE * duration);
  const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const sweep = 180 + 420 * Math.min(1, t / 0.45);
    let s = 0;
    s += triangle(t, sweep) * ad(t, 0.02, 3.2) * 0.34;
    s += sine(t, 440) * ad(t, 0.01, 2.2) * 0.28;
    s += sine(t, 660) * ad(t, 0.015, 2.6) * 0.2;
    s += sine(t, 880) * ad(t, 0.02, 3.4) * 0.12;
    mono[i] = s * 0.75;
  }
  lowpass(mono, 5200);
  writeWav("sfx-reveal.wav", toStereo(mono, 0.008));
}

function generateClick() {
  // Subtle UI tick under a cursor tap.
  const duration = 0.16;
  const n = Math.round(SAMPLE_RATE * duration);
  const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 720 * decay(t, 26) + 300;
    mono[i] = sine(t, freq) * ad(t, 0.002, 60) * 0.5;
  }
  writeWav("sfx-click.wav", toStereo(mono));
}

function generateWhoosh() {
  // Short airy transition. Filtered noise with a rising band.
  const duration = 0.6;
  const n = Math.round(SAMPLE_RATE * duration);
  const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const noise = Math.sin(i * 45.233) * 23456.789;
    const sample = noise - Math.floor(noise) - 0.5;
    const env = Math.sin(Math.PI * Math.min(1, t / duration));
    mono[i] = sample * env * 0.42 + saw(t, 160 + 900 * (t / duration)) * env * 0.06;
  }
  lowpass(mono, 3400);
  writeWav("sfx-whoosh.wav", toStereo(mono, 0.02));
}

function generateSuccess() {
  // Three-note confirmation for a completed action.
  const duration = 0.9;
  const n = Math.round(SAMPLE_RATE * duration);
  const mono = new Float32Array(n);
  const notes = [523.25, 659.25, 783.99];
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    let s = 0;
    notes.forEach((freq, index) => {
      const start = index * 0.085;
      if (t >= start) {
        s += sine(t - start, freq) * ad(t - start, 0.006, 7) * 0.33;
      }
    });
    mono[i] = s * 0.62;
  }
  writeWav("sfx-success.wav", toStereo(mono, 0.006));
}

/* ------------------------------------------------------------------ *
 * Main
 * ------------------------------------------------------------------ */

console.log("Generating Samyoj launch film soundtrack...\n");
console.log("Music bed:");
generateMusicBed();
console.log("\nSound effects:");
generateMessage();
generateReveal();
generateClick();
generateWhoosh();
generateSuccess();
console.log("\nDone. Files are in video/public/audio/");
console.log("These are generated, not licensed stock. Safe for commercial use.\n");
