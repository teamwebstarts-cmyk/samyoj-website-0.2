#!/usr/bin/env node
/**
 * Renders the full delivery matrix.
 *
 * 3 cuts x 3 aspect ratios = 9 MP4s, plus 3 thumbnail PNGs taken from
 * frame 150 of the master (the logo reveal).
 * Language defaults to Hinglish and can be overridden:
 *
 *   node scripts/render-all.mjs
 *   node scripts/render-all.mjs --language=english
 *   node scripts/render-all.mjs --cut=hero
 *   node scripts/render-all.mjs --concurrency=2
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT = join(ROOT, "out");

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

const CUTS = ["master", "hero", "bumper"];
const ASPECTS = ["landscape", "vertical", "square"];

mkdirSync(OUT, { recursive: true });

const audioExists = existsSync(
  join(ROOT, "public", "audio", "samyoj-launch-bed.wav")
);
if (!audioExists) {
  console.warn(
    "\n  Audio files not found. Run `npm run audio:generate` first for a film with sound.\n" +
      "  Rendering silent for now.\n"
  );
}

const voiceoverExists = existsSync(
  join(ROOT, "public", "audio", `voiceover-${language}.wav`)
);

const props = JSON.stringify({
  language,
  enableMusic: audioExists,
  enableSoundEffects: audioExists,
  enableVoiceover: voiceoverExists,
});

const targets = [];
for (const cut of CUTS) {
  if (onlyCut && cut !== onlyCut) continue;
  for (const aspect of ASPECTS) {
    targets.push({ cut, aspect });
  }
}

console.log(
  `\nRendering ${targets.length} videos (language: ${language}, voice-over: ${voiceoverExists})\n`
);

let index = 0;
for (const { cut, aspect } of targets) {
  index += 1;
  const compositionId = `samyoj-${cut}-${aspect}`;
  const outputPath = join(OUT, `${compositionId}-${language}.mp4`);

  console.log(`[${index}/${targets.length}] ${compositionId}`);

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
    console.error(`  FAILED: ${compositionId}`);
    process.exitCode = 1;
  }
}

// Thumbnails: frame 150 of each master is the brand reveal.
if (!onlyCut || onlyCut === "master") {
  console.log("\nRendering thumbnails (master, frame 150)\n");
  for (const aspect of ASPECTS) {
    const compositionId = `samyoj-master-${aspect}`;
    const outputPath = join(OUT, `samyoj-thumbnail-${aspect}.png`);
    try {
      execFileSync(
        "npx",
        [
          "remotion",
          "still",
          compositionId,
          outputPath,
          `--props=${props}`,
          "--frame=150",
          "--log=error",
        ],
        { cwd: ROOT, stdio: "inherit" }
      );
      console.log(`  samyoj-thumbnail-${aspect}.png`);
    } catch {
      console.error(`  FAILED: thumbnail ${aspect}`);
    }
  }
}

console.log(`\nDone. Output in ${OUT}\n`);
