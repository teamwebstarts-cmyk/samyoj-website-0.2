#!/usr/bin/env node
/**
 * Preflight check for the Samyoj launch film.
 *
 * Usage
 *   node scripts/check-assets.mjs
 *   node scripts/check-assets.mjs --voiceover
 *   node scripts/check-assets.mjs --voiceover --language=english
 *
 * What it checks
 *   1. Music bed and the five SFX produced by scripts/generate-audio.mjs.
 *   2. When --voiceover is passed, the eight per-scene narration files:
 *        public/audio/vo/<language>/<scene>.wav
 *   3. Every WAV it finds has a valid RIFF/WAVE PCM header.
 *   4. Every narration file fits inside its scene slot in the 48 s master,
 *      after the pre-roll. A file that runs long is cut off mid-word by the
 *      Soundtrack's Sequence, which is easy to miss in a quick review.
 *
 * Zero dependencies. Reads WAV headers by hand.
 *
 * Keep SCENES and VO_PREROLL in sync with src/types.ts and
 * src/audio/cues.ts. They are duplicated here on purpose: this script must
 * run with plain Node, without a TypeScript toolchain.
 */
import { existsSync, openSync, readSync, closeSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const AUDIO = join(ROOT, "public", "audio");

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .filter((a) => a.startsWith("--"))
    .map((a) => {
      const [key, value = "true"] = a.replace(/^--/, "").split("=");
      return [key, value];
    })
);

const language = args.language ?? "hinglish";
const requireVoiceover = args.voiceover === "true";

if (!["hinglish", "english"].includes(language)) {
  console.error(`Unknown language "${language}". Use hinglish or english.`);
  process.exit(1);
}

/* ------------------------------------------------------------------ *
 * Mirror of the master cut timing in src/types.ts (seconds).
 * ------------------------------------------------------------------ */
const MASTER_SCENES = [
  ["hook", 5],
  ["reveal", 4],
  ["inbox", 7],
  ["ai", 7],
  ["workflow", 7],
  ["outcome", 6],
  ["offer", 6],
  ["cta", 6],
];

/** Mirror of VO_OFFSET_SECONDS in src/audio/cues.ts. */
const VO_PREROLL = 0.35;

const MUSIC = "samyoj-launch-bed.wav";
const SFX = [
  "sfx-message.wav",
  "sfx-reveal.wav",
  "sfx-click.wav",
  "sfx-whoosh.wav",
  "sfx-success.wav",
];

/* ------------------------------------------------------------------ *
 * WAV header reader
 * ------------------------------------------------------------------ */

/**
 * Returns { ok, reason?, seconds?, sampleRate?, channels?, bitDepth? }.
 * Walks the chunk list instead of assuming a 44-byte header, because
 * TTS tools and DAWs often insert LIST or bext chunks before "data".
 */
function readWav(path) {
  let fd;
  try {
    fd = openSync(path, "r");
    const size = statSync(path).size;
    if (size < 44) return { ok: false, reason: "file shorter than a WAV header" };

    const head = Buffer.alloc(12);
    readSync(fd, head, 0, 12, 0);
    if (head.toString("ascii", 0, 4) !== "RIFF") {
      return { ok: false, reason: "missing RIFF signature" };
    }
    if (head.toString("ascii", 8, 12) !== "WAVE") {
      return { ok: false, reason: "missing WAVE signature" };
    }

    let offset = 12;
    let fmt = null;
    let dataBytes = null;
    const chunkHeader = Buffer.alloc(8);

    while (offset + 8 <= size) {
      readSync(fd, chunkHeader, 0, 8, offset);
      const id = chunkHeader.toString("ascii", 0, 4);
      const length = chunkHeader.readUInt32LE(4);

      if (id === "fmt ") {
        const body = Buffer.alloc(Math.min(length, 40));
        readSync(fd, body, 0, body.length, offset + 8);
        fmt = {
          format: body.readUInt16LE(0),
          channels: body.readUInt16LE(2),
          sampleRate: body.readUInt32LE(4),
          byteRate: body.readUInt32LE(8),
          bitDepth: body.readUInt16LE(14),
        };
      } else if (id === "data") {
        dataBytes = length;
        break;
      }

      // Chunks are word-aligned.
      offset += 8 + length + (length % 2);
    }

    if (!fmt) return { ok: false, reason: "no fmt chunk" };
    if (dataBytes === null) return { ok: false, reason: "no data chunk" };
    // 1 = PCM, 3 = IEEE float, 0xFFFE = extensible. All decode in Chrome.
    if (![1, 3, 0xfffe].includes(fmt.format)) {
      return { ok: false, reason: `unsupported WAV format code ${fmt.format}` };
    }
    if (fmt.byteRate === 0) return { ok: false, reason: "byte rate is zero" };

    return {
      ok: true,
      seconds: dataBytes / fmt.byteRate,
      sampleRate: fmt.sampleRate,
      channels: fmt.channels,
      bitDepth: fmt.bitDepth,
    };
  } catch (error) {
    return { ok: false, reason: error.message };
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}

/* ------------------------------------------------------------------ *
 * Report
 * ------------------------------------------------------------------ */

const rows = [];
let failures = 0;
let warnings = 0;

function check(path, { required, maxSeconds } = {}) {
  const label = relative(ROOT, path);
  if (!existsSync(path)) {
    rows.push([required ? "MISSING" : "absent", label, ""]);
    if (required) failures++;
    return;
  }

  const info = readWav(path);
  if (!info.ok) {
    rows.push(["BROKEN", label, info.reason]);
    failures++;
    return;
  }

  const detail = `${info.seconds.toFixed(2)}s · ${info.sampleRate} Hz · ${
    info.channels
  }ch · ${info.bitDepth}-bit`;

  if (maxSeconds !== undefined && info.seconds > maxSeconds) {
    rows.push([
      "TOO LONG",
      label,
      `${detail} · slot is ${maxSeconds.toFixed(2)}s, will be cut off`,
    ]);
    warnings++;
    return;
  }

  if (info.sampleRate !== 48000 && info.sampleRate !== 44100) {
    rows.push(["check", label, `${detail} · unusual sample rate`]);
    warnings++;
    return;
  }

  rows.push(["ok", label, detail]);
}

console.log("\nSamyoj launch film · asset preflight\n");

check(join(AUDIO, MUSIC), { required: true });
for (const name of SFX) check(join(AUDIO, name), { required: true });

for (const [scene, seconds] of MASTER_SCENES) {
  check(join(AUDIO, "vo", language, `${scene}.wav`), {
    required: requireVoiceover,
    maxSeconds: seconds - VO_PREROLL,
  });
}

const width = Math.max(...rows.map((r) => r[1].length));
for (const [status, label, detail] of rows) {
  const tag = status.padEnd(8);
  console.log(`  ${tag}  ${label.padEnd(width)}  ${detail}`);
}

console.log("");

if (failures > 0) {
  const musicMissing = rows.some(
    (r) => r[0] === "MISSING" && !r[1].includes(`${join("vo", "")}`)
  );
  if (musicMissing) {
    console.log("  Music or SFX missing. Run:  npm run audio:generate");
  }
  if (requireVoiceover) {
    console.log(
      `  Voice-over required. Record or generate one WAV per scene into public/audio/vo/${language}/`
    );
    console.log("  Script lines are in src/copy/content.ts (the `voiceover` field).");
  }
  console.log(`\n  ${failures} problem(s). Render would fail or be silent.\n`);
  process.exit(1);
}

if (warnings > 0) {
  console.log(`  ${warnings} warning(s). Render will run; review the lines above.\n`);
} else {
  console.log("  All required assets present.\n");
}

if (!requireVoiceover) {
  console.log(
    "  Voice-over not required for this run. Pass --voiceover to check narration.\n"
  );
}
