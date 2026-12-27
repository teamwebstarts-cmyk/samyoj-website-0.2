import type { Cut, Language, SceneId } from "../types";

export type SfxName = "message" | "reveal" | "click" | "whoosh" | "success";

export type SfxCue = {
  scene: SceneId;
  timeInSeconds: number;
  name: SfxName;
  volume: number;
};

/**
 * Audio punctuation, never decorative noise.
 * Every hit maps to a visible event in a scene. Times are relative to the
 * scene's own start, so they stay correct in every cut. Cues that fall
 * past the end of a shortened scene are dropped by the Soundtrack.
 */
export const SFX_CUES: readonly SfxCue[] = [
  { scene: "hook", timeInSeconds: 0.9, name: "message", volume: 0.5 },
  { scene: "hook", timeInSeconds: 1.65, name: "message", volume: 0.4 },
  { scene: "hook", timeInSeconds: 2.35, name: "message", volume: 0.32 },
  { scene: "reveal", timeInSeconds: 0.15, name: "reveal", volume: 0.72 },
  { scene: "inbox", timeInSeconds: 1.3, name: "click", volume: 0.42 },
  { scene: "inbox", timeInSeconds: 2.1, name: "click", volume: 0.34 },
  { scene: "ai", timeInSeconds: 2.25, name: "success", volume: 0.38 },
  { scene: "workflow", timeInSeconds: 1.25, name: "whoosh", volume: 0.28 },
  { scene: "workflow", timeInSeconds: 3.25, name: "whoosh", volume: 0.28 },
  { scene: "workflow", timeInSeconds: 5.1, name: "success", volume: 0.4 },
  { scene: "outcome", timeInSeconds: 0.2, name: "whoosh", volume: 0.22 },
  { scene: "offer", timeInSeconds: 1.25, name: "reveal", volume: 0.28 },
  { scene: "cta", timeInSeconds: 0.1, name: "reveal", volume: 0.65 },
  { scene: "cta", timeInSeconds: 0.95, name: "click", volume: 0.3 },
] as const;

/**
 * Where each voice-over line starts inside its scene. A short pre-roll
 * lets the scene's first visual beat land before the narrator speaks.
 *
 * Keep in sync with VO_PREROLL in scripts/check-assets.mjs.
 */
export const VO_OFFSET_SECONDS: Record<SceneId, number> = {
  hook: 0.35,
  reveal: 0.3,
  inbox: 0.35,
  ai: 0.35,
  workflow: 0.35,
  outcome: 0.3,
  offer: 0.3,
  cta: 0.3,
};

/**
 * Length of the volume ramp at the end of every narration clip, in
 * seconds. If a recording runs a little long, the ramp turns a hard
 * mid-word cut into a short fade.
 */
export const VO_FADE_OUT_SECONDS = 0.25;

/**
 * Point in the generated music bed where each cut starts playing.
 *
 * The bed opens with a soft, drum-light intro for the master's problem
 * hook and switches to the full groove at ~4.6 s. The bumper has no hook,
 * so it starts on the groove; the hero cut has a 3 s hook and starts just
 * early enough to land the groove on its reveal.
 */
export const MUSIC_START_SECONDS: Record<Cut, number> = {
  master: 0,
  hero: 1.6,
  bumper: 4.6,
};

/**
 * Narration file layout
 *
 *   master:  public/audio/vo/<language>/<scene>.wav
 *   hero:    public/audio/vo/<language>/hero/<scene>.wav
 *   bumper:  public/audio/vo/<language>/bumper/<scene>.wav
 *
 * The master lines are written for 4-7 second scenes. The same scene is
 * only 2-4 seconds long in the hero cut and 3 seconds in the bumper, so
 * those cuts need their own shorter recordings. Reusing a master line
 * there would be cut off mid-sentence. See VOICEOVER.md for every line.
 */
export const voiceoverPath = (
  language: Language,
  scene: SceneId,
  cut: Cut
): string =>
  cut === "master"
    ? `audio/vo/${language}/${scene}.wav`
    : `audio/vo/${language}/${cut}/${scene}.wav`;

export const AUDIO_FILES = {
  music: "audio/samyoj-launch-bed.wav",
  voiceover: voiceoverPath,
  sfx: {
    message: "audio/sfx-message.wav",
    reveal: "audio/sfx-reveal.wav",
    click: "audio/sfx-click.wav",
    whoosh: "audio/sfx-whoosh.wav",
    success: "audio/sfx-success.wav",
  },
} as const;

/** Music level with and without narration on top. */
export const MUSIC_GAIN = {
  alone: 0.26,
  underVoice: 0.15,
} as const;
