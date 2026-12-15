import { z } from "zod";

export const CutSchema = z.enum(["master", "hero", "bumper"]);
export const LanguageSchema = z.enum(["hinglish", "english"]);
export const AspectSchema = z.enum(["landscape", "vertical", "square"]);

export const LaunchFilmSchema = z.object({
  cut: CutSchema,
  language: LanguageSchema,
  aspect: AspectSchema,
  /** Music and SFX are generated locally by scripts/generate-audio.mjs. */
  enableMusic: z.boolean(),
  enableSoundEffects: z.boolean(),
  /**
   * Off until narration WAVs exist. Layout, one file per scene:
   *   master  public/audio/vo/<language>/<scene>.wav
   *   hero    public/audio/vo/<language>/hero/<scene>.wav
   *   bumper  public/audio/vo/<language>/bumper/<scene>.wav
   * Every line is in VOICEOVER.md. The film stays fully understandable
   * without sound because every VO line is also a burned-in caption.
   */
  enableVoiceover: z.boolean(),
  /** Review-only guides (title-safe box, caption baseline). Never enabled in exports. */
  showSafeArea: z.boolean(),
});

export type Cut = z.infer<typeof CutSchema>;
export type Language = z.infer<typeof LanguageSchema>;
export type Aspect = z.infer<typeof AspectSchema>;
export type LaunchFilmProps = z.infer<typeof LaunchFilmSchema>;

export const defaultFilmProps: LaunchFilmProps = {
  cut: "master",
  language: "hinglish",
  aspect: "landscape",
  enableMusic: true,
  enableSoundEffects: true,
  enableVoiceover: false,
  showSafeArea: false,
};

export type SceneId =
  | "hook"
  | "reveal"
  | "inbox"
  | "ai"
  | "workflow"
  | "outcome"
  | "offer"
  | "cta";

export type SceneDefinition = {
  id: SceneId;
  durationInSeconds: number;
  /** VO/SFX pre-roll inside the scene. */
  audioOffsetInSeconds?: number;
};

/**
 * 48-second master. Exact requested range: 40–50 seconds.
 *
 * 0–5   Hook: visible before YouTube's 5-second skip point.
 * 5–9   Brand reveal.
 * 9–16  Shared inbox product proof.
 * 16–23 AI qualification.
 * 23–30 Handoff and follow-up workflow.
 * 30–36 Outcome.
 * 36–42 Verified trial and pricing.
 * 42–48 Domain and CTA.
 *
 * Mirrored in scripts/check-assets.mjs and scripts/render-all.mjs.
 */
export const MASTER_SCENES: readonly SceneDefinition[] = [
  { id: "hook", durationInSeconds: 5 },
  { id: "reveal", durationInSeconds: 4 },
  { id: "inbox", durationInSeconds: 7 },
  { id: "ai", durationInSeconds: 7 },
  { id: "workflow", durationInSeconds: 7 },
  { id: "outcome", durationInSeconds: 6 },
  { id: "offer", durationInSeconds: 6 },
  { id: "cta", durationInSeconds: 6 },
] as const;

/** 15-second paid-social cut: promise → product → outcome → CTA. */
export const HERO_SCENES: readonly SceneDefinition[] = [
  { id: "hook", durationInSeconds: 3 },
  { id: "reveal", durationInSeconds: 2 },
  { id: "inbox", durationInSeconds: 4 },
  { id: "outcome", durationInSeconds: 3 },
  { id: "cta", durationInSeconds: 3 },
] as const;

/** 6-second YouTube bumper: brand, proposition, domain. */
export const BUMPER_SCENES: readonly SceneDefinition[] = [
  { id: "reveal", durationInSeconds: 3 },
  { id: "cta", durationInSeconds: 3 },
] as const;

export const getScenesForCut = (cut: Cut): readonly SceneDefinition[] => {
  switch (cut) {
    case "master":
      return MASTER_SCENES;
    case "hero":
      return HERO_SCENES;
    case "bumper":
      return BUMPER_SCENES;
  }
};

export const getDurationInFrames = (cut: Cut, fps: number): number =>
  getScenesForCut(cut).reduce(
    (total, scene) => total + Math.round(scene.durationInSeconds * fps),
    0
  );
