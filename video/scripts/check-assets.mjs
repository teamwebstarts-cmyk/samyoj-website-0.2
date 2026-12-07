#!/usr/bin/env node
/**
 * Audio preflight for the Samyoj launch film.
 *
 * Usage
 *   node scripts/check-assets.mjs
 *   node scripts/check-assets.mjs --voiceover
 *   node scripts/check-assets.mjs --voiceover --language=english
 *   node scripts/check-assets.mjs --voiceover --cut=hero
 *
 * Checks RIFF/WAVE headers, sample metadata and narration duration. The
 * narration layout and exact scripts are documented in VOICEOVER.md.
 */
import { closeSync, existsSync, openSync, readSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const AUDIO = join(ROOT, "public", "audio");

const args = Object.fromEntries(
  process.argv.slice(2).filter((a) => a.startsWith("--")).map((a) => {
    const [key, value = "true"] = a.replace(/^--/, "").split("=");
    return [key, value];
  })
);

const language = args.language ?? "hinglish";
const onlyCut = args.cut;
const requireVoiceover = args.voiceover === "true";
const VO_PREROLL = 0.35;

const CUTS = {
  master: [
    ["hook", 5], ["reveal", 4], ["inbox", 7], ["ai", 7],
    ["workflow", 7], ["outcome", 6], ["offer", 6], ["cta", 6],
  ],
  hero: [["hook", 3], ["reveal", 2], ["inbox", 4], ["outcome", 3], ["cta", 3]],
  bumper: [["reveal", 3], ["cta", 3]],
};

if (!["hinglish", "english"].includes(language)) throw new Error(`Unknown language: ${language}`);
if (onlyCut && !CUTS[onlyCut]) throw new Error(`Unknown cut: ${onlyCut}`);

const selectedCuts = onlyCut ? [onlyCut] : Object.keys(CUTS);
const bed = [
  "samyoj-launch-bed.wav", "sfx-message.wav", "sfx-reveal.wav",
  "sfx-click.wav", "sfx-whoosh.wav", "sfx-success.wav",
];

function readWav(path) {
  let fd;
  try {
    fd = openSync(path, "r");
    const size = statSync(path).size;
    if (size < 44) return { ok: false, reason: "shorter than WAV header" };
    const head = Buffer.alloc(12);
    readSync(fd, head, 0, 12, 0);
    if (head.toString("ascii", 0, 4) !== "RIFF" || head.toString("ascii", 8, 12) !== "WAVE") {
      return { ok: false, reason: "missing RIFF/WAVE signature" };
    }
    let offset = 12;
    let fmt = null;
    let dataBytes = null;
    while (offset + 8 <= size) {
      const chunk = Buffer.alloc(8);
      readSync(fd, chunk, 0, 8, offset);
      const id = chunk.toString("ascii", 0, 4);
      const length = chunk.readUInt32LE(4);
      if (id === "fmt ") {
        const body = Buffer.alloc(Math.min(length, 40));
        readSync(fd, body, 0, body.length, offset + 8);
        if (body.length < 16) return { ok: false, reason: "invalid fmt chunk" };
        fmt = {
          format: body.readUInt16LE(0), channels: body.readUInt16LE(2),
          sampleRate: body.readUInt32LE(4), byteRate: body.readUInt32LE(8),
          bitDepth: body.readUInt16LE(14),
        };
      }
      if (id === "data") { dataBytes = length; break; }
      offset += 8 + length + (length % 2);
    }
    if (!fmt || dataBytes === null) return { ok: false, reason: "missing fmt/data chunk" };
    if (![1, 3, 0xfffe].includes(fmt.format) || fmt.byteRate <= 0) {
      return { ok: false, reason: `unsupported WAV format ${fmt.format}` };
    }
    return {
      ok: true, seconds: dataBytes / fmt.byteRate, sampleRate: fmt.sampleRate,
      channels: fmt.channels, bitDepth: fmt.bitDepth,
    };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : String(error) };
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}

const rows = [];
let failures = 0;
let warnings = 0;

function check(path, { required = false, maxSeconds } = {}) {
  const label = relative(ROOT, path);
  if (!existsSync(path)) {
    rows.push([required ? "MISSING" : "absent", label, ""]);
    if (required) failures++;
    return;
  }
  const info = readWav(path);
  if (!info.ok) {
    rows.push(["BROKEN", label, info.reason]); failures++; return;
  }
  const detail = `${info.seconds.toFixed(2)}s · ${info.sampleRate}Hz · ${info.channels}ch · ${info.bitDepth}-bit`;
  if (maxSeconds && info.seconds > maxSeconds) {
    rows.push(["TOO LONG", label, `${detail} · slot ${maxSeconds.toFixed(2)}s`]);
    warnings++; return;
  }
  if (![44100, 48000].includes(info.sampleRate)) {
    rows.push(["check", label, `${detail} · unusual sample rate`]); warnings++; return;
  }
  rows.push(["ok", label, detail]);
}

console.log("\nSamyoj launch film · audio preflight\n");
for (const file of bed) check(join(AUDIO, file), { required: true });

for (const cut of selectedCuts) {
  for (const [scene, seconds] of CUTS[cut]) {
    const path = cut === "master"
      ? join(AUDIO, "vo", language, `${scene}.wav`)
      : join(AUDIO, "vo", language, cut, `${scene}.wav`);
    check(path, { required: requireVoiceover, maxSeconds: seconds - VO_PREROLL });
  }
}

const width = Math.max(1, ...rows.map((r) => r[1].length));
for (const [status, label, detail] of rows) {
  console.log(`  ${status.padEnd(8)}  ${label.padEnd(width)}  ${detail}`);
}
console.log("");

if (failures) {
  console.log("  Generate music/SFX: npm run audio:generate");
  if (requireVoiceover) console.log("  Narration scripts and paths: VOICEOVER.md");
  console.log(`\n  ${failures} blocking problem(s).\n`);
  process.exit(1);
}
if (warnings) console.log(`  ${warnings} warning(s): review timing before final render.\n`);
else console.log("  All required assets are valid.\n");
if (!requireVoiceover) console.log("  Narration optional. Pass --voiceover to require it.\n");
