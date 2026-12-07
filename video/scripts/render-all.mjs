#!/usr/bin/env node
/**
 * Renders the delivery matrix.
 *
 * Examples
 *   node scripts/render-all.mjs
 *   node scripts/render-all.mjs --language=english
 *   node scripts/render-all.mjs --cut=hero
 *   node scripts/render-all.mjs --voiceover
 *   node scripts/render-all.mjs --concurrency=2
 *
 * The script does not silently enable narration unless every required WAV
 * for a cut exists. Master, hero and bumper have separate recordings; see
 * VOICEOVER.md. Missing music/SFX produces a silent render with a warning.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT = join(ROOT, "out");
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
const onlyCut = args.cut;
const concurrency = args.concurrency;
const requestedVoiceover = args.voiceover === "true";

const CUTS = ["master", "hero", "bumper"];
const ASPECTS = ["landscape", "vertical", "square"];
const SCENES = {
  master: ["hook", "reveal", "inbox", "ai", "workflow", "outcome", "offer", "cta"],
  hero: ["hook", "reveal", "inbox", "outcome", "cta"],
  bumper: ["reveal", "cta"],
};

if (!["hinglish", "english"].includes(language)) {
  throw new Error(`Unknown language: ${language}`);
}
if (onlyCut && !CUTS.includes(onlyCut)) {
  throw new Error(`Unknown cut: ${onlyCut}`);
}

mkdirSync(OUT, { recursive: true });

const requiredBed = [
  "samyoj-launch-bed.wav",
  "sfx-message.wav",
  "sfx-reveal.wav",
  "sfx-click.wav",
  "sfx-whoosh.wav",
  "sfx-success.wav",
];
const audioExists = requiredBed.every((file) => existsSync(join(AUDIO, file)));
if (!audioExists) {
  console.warn(
    "\n  Music/SFX are incomplete. Run `npm run audio:generate`. " +
      "This batch will render silently.\n"
  );
}

const voPath = (cut, scene) =>
  cut === "master"
    ? join(AUDIO, "vo", language, `${scene}.wav`)
    : join(AUDIO, "vo", language, cut, `${scene}.wav`);

const voiceoverReady = (cut) =>
  SCENES[cut].every((scene) => existsSync(voPath(cut, scene)));

const selectedCuts = onlyCut ? [onlyCut] : CUTS;
if (requestedVoiceover) {
  const missingCuts = selectedCuts.filter((cut) => !voiceoverReady(cut));
  if (missingCuts.length > 0) {
    console.error(
      `\n  Narration requested, but files are incomplete for: ${missingCuts.join(", ")}.`
    );
    console.error("  Run `npm run check:voiceover` and see VOICEOVER.md.\n");
    process.exit(1);
  }
}

const targets = [];
for (const cut of selectedCuts) {
  for (const aspect of ASPECTS) targets.push({ cut, aspect });
}

console.log(`\nRendering ${targets.length} videos · ${language}\n`);

let failures = 0;
for (let index = 0; index < targets.length; index++) {
  const { cut, aspect } = targets[index];
  const compositionId = `samyoj-${cut}-${aspect}`;
  const outputPath = join(OUT, `${compositionId}-${language}.mp4`);
  const enableVoiceover = requestedVoiceover && voiceoverReady(cut);
  const props = JSON.stringify({
    cut,
    aspect,
    language,
    enableMusic: audioExists,
    enableSoundEffects: audioExists,
    enableVoiceover,
    showSafeArea: false,
  });

  console.log(
    `[${index + 1}/${targets.length}] ${compositionId}` +
      (enableVoiceover ? " · VO" : "")
  );

  const cliArgs = [
    "remotion",
    "render",
    compositionId,
    outputPath,
    `--props=${props}`,
    "--log=error",
  ];
  if (concurrency) cliArgs.push(`--concurrency=${concurrency}`);

  try {
    execFileSync("npx", cliArgs, { cwd: ROOT, stdio: "inherit" });
  } catch {
    failures++;
    console.error(`  FAILED: ${compositionId}`);
  }
}

// Frame 165 is inside the logo reveal, not on the 5-second boundary.
if (!onlyCut || onlyCut === "master") {
  console.log("\nRendering thumbnails · master frame 165\n");
  for (const aspect of ASPECTS) {
    const compositionId = `samyoj-master-${aspect}`;
    const outputPath = join(OUT, `samyoj-thumbnail-${aspect}.png`);
    const props = JSON.stringify({
      cut: "master",
      aspect,
      language,
      enableMusic: false,
      enableSoundEffects: false,
      enableVoiceover: false,
      showSafeArea: false,
    });
    try {
      execFileSync(
        "npx",
        [
          "remotion",
          "still",
          compositionId,
          outputPath,
          `--props=${props}`,
          "--frame=165",
          "--log=error",
        ],
        { cwd: ROOT, stdio: "inherit" }
      );
      console.log(`  samyoj-thumbnail-${aspect}.png`);
    } catch {
      failures++;
      console.error(`  FAILED: thumbnail ${aspect}`);
    }
  }
}

console.log(`\nOutput: ${OUT}\n`);
if (failures > 0) process.exit(1);
