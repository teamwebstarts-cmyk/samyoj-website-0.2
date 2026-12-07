import type { SceneId } from "../types";

export type SfxName = "message" | "reveal" | "click" | "whoosh" | "success";

export type SfxCue = {
  scene: SceneId;
  timeInSeconds: number;
  name: SfxName;
  volume: number;
};

/**
 * Audio punctuation, never decorative noise.
 * Every hit maps to a visible event in a scene.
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
  { scene: "offer", timeInSeconds: 1.25, name: "reveal", volume: 0.28 },
  { scene: "cta", timeInSeconds: 0.1, name: "reveal", volume: 0.65 },
] as const;

export const AUDIO_FILES = {
  music: "audio/samyoj-launch-bed.wav",
  voiceover: {
    hinglish: "audio/voiceover-hinglish.wav",
    english: "audio/voiceover-english.wav",
  },
  sfx: {
    message: "audio/sfx-message.wav",
    reveal: "audio/sfx-reveal.wav",
    click: "audio/sfx-click.wav",
    whoosh: "audio/sfx-whoosh.wav",
    success: "audio/sfx-success.wav",
  },
} as const;
