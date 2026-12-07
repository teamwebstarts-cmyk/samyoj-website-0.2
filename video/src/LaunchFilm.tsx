import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { getFilmCopy } from "./copy/content";
import { getCanvasLayout } from "./layout";
import { getScenesForCut } from "./types";
import type { LaunchFilmProps, SceneId } from "./types";
import type { SceneProps } from "./scenes/scene-types";
import { HookScene } from "./scenes/HookScene";
import { RevealScene } from "./scenes/RevealScene";
import { InboxScene } from "./scenes/InboxScene";
import { AIScene } from "./scenes/AIScene";
import { WorkflowScene } from "./scenes/WorkflowScene";
import { OutcomeScene } from "./scenes/OutcomeScene";
import { OfferScene } from "./scenes/OfferScene";
import { CTAScene } from "./scenes/CTAScene";
import { HUD } from "./components/HUD";
import { FilmGrain } from "./components/FilmGrain";
import { CaptionTimingProvider } from "./components/Caption";
import { Soundtrack } from "./Soundtrack";
import { dark } from "./brand/tokens";
import "./brand/fonts";

const SCENE_COMPONENTS: Record<SceneId, React.FC<SceneProps>> = {
  hook: HookScene,
  reveal: RevealScene,
  inbox: InboxScene,
  ai: AIScene,
  workflow: WorkflowScene,
  outcome: OutcomeScene,
  offer: OfferScene,
  cta: CTAScene,
};

/**
 * The complete Samyoj launch film.
 *
 * One scene tree serves every cut, aspect ratio and language.
 *
 * Transition model
 * ----------------
 * Every scene fades itself in and out with sceneFade(). If two adjacent
 * scenes fade at the same moment, both are partly transparent together
 * and the dark canvas shows through as a dim blink. To get a clean
 * picture-to-picture dissolve:
 *
 *   - The incoming scene starts LEAD_IN frames before the cut point and
 *     renders on top (later Sequences paint above earlier ones).
 *   - The outgoing scene keeps running for TAIL frames past the cut point,
 *     so its own fade-out only begins once the incoming scene is opaque.
 *
 * The final scene has no tail, so the film ends exactly on time.
 *
 * Caption timing
 * --------------
 * That overlap means a scene's Sequence is longer than the scene's
 * narrative slot. Captions must not use the Sequence length, or the
 * outgoing caption is still opaque while the incoming one fades in and
 * two bars sit on screen at once. CaptionTimingProvider hands each scene
 * the nominal length and the lead-in so the caption clears in time.
 */
export const LaunchFilm: React.FC<LaunchFilmProps> = ({
  cut,
  language,
  aspect,
  enableMusic,
  enableSoundEffects,
  enableVoiceover,
  showSafeArea,
}) => {
  const {
    fps,
    width,
    height,
    durationInFrames: compositionLength,
  } = useVideoConfig();

  const layout = useMemo(
    () => getCanvasLayout(aspect, width, height),
    [aspect, width, height]
  );
  const copy = useMemo(() => getFilmCopy(language), [language]);
  const scenes = getScenesForCut(cut);

  // Incoming scene begins this early, then fades in over ~0.3 s.
  const BASE_LEAD_IN = Math.round(0.22 * fps);
  // Outgoing scene lingers this long under the incoming one.
  const BASE_TAIL = Math.round(0.45 * fps);

  const sequences = useMemo(() => {
    const frameLengths = scenes.map((scene) =>
      Math.round(scene.durationInSeconds * fps)
    );

    /**
     * Clamp the overlap to a third of the shorter neighbouring scene.
     * A 2 s scene at 30 fps is 60 frames, so the defaults are already
     * safe, but a future short custom cut must not produce a negative
     * sequence start or a tail longer than the scene itself.
     */
    const overlapFor = (index: number) => {
      const current = frameLengths[index] ?? 0;
      const previous = frameLengths[index - 1] ?? current;
      const cap = Math.max(1, Math.floor(Math.min(current, previous) / 3));
      return {
        leadIn: Math.min(BASE_LEAD_IN, cap),
        tail: Math.min(BASE_TAIL, cap),
      };
    };

    let cutPoint = 0;

    return scenes.map((scene, index) => {
      const nominal = frameLengths[index] ?? Math.round(fps);
      const isFirst = index === 0;
      const isLast = index === scenes.length - 1;

      const { leadIn } = overlapFor(index);
      // The tail must fit under the NEXT scene's lead-in window, so the
      // next scene's overlap figures are the ones that matter here.
      const nextOverlap = isLast ? null : overlapFor(index + 1);
      const tail = nextOverlap ? nextOverlap.tail : 0;

      const start = isFirst ? 0 : Math.max(0, cutPoint - leadIn);
      const end = isLast ? cutPoint + nominal : cutPoint + nominal + tail;
      const clampedEnd = Math.min(end, compositionLength);
      const length = Math.max(1, clampedEnd - start);

      cutPoint += nominal;

      const Component = SCENE_COMPONENTS[scene.id];

      /**
       * How far into this Sequence the narrative slot ends.
       * For a scene that starts early, its own lead-in is already spent
       * before the slot begins, so it has to be added back.
       */
      const nominalWithinSequence = isFirst ? nominal : nominal + leadIn;
      // The lead-in of the NEXT scene is what the caption must clear.
      const nextLeadIn = nextOverlap ? nextOverlap.leadIn : 0;

      return (
        <Sequence
          key={`${scene.id}-${index}`}
          from={start}
          durationInFrames={length}
          layout="none"
          name={`${String(index + 1).padStart(2, "0")} · ${scene.id}`}
        >
          <CaptionTimingProvider
            value={{
              nominalDurationInFrames: nominalWithinSequence,
              leadInFrames: nextLeadIn,
            }}
          >
            <Component
              copy={copy[scene.id]}
              layout={layout}
              durationInFrames={length}
            />
          </CaptionTimingProvider>
        </Sequence>
      );
    });
  }, [scenes, fps, compositionLength, copy, layout, BASE_LEAD_IN, BASE_TAIL]);

  return (
    <AbsoluteFill style={{ backgroundColor: dark.canvas }}>
      {sequences}

      {/* Subtle grain sits above scenes, below HUD and captions. */}
      <FilmGrain />

      {/*
        HUD rides above every scene. The bumper is too short for it: at
        6 s a progress bar reads as clutter rather than orientation.
        Progress is measured against the real composition length so the
        bar lands on exactly 100% at the final frame.
      */}
      {cut !== "bumper" ? (
        <HUD layout={layout} totalDurationInFrames={compositionLength} />
      ) : null}

      {/* Review-only guides. Never enabled in exports. */}
      {showSafeArea ? (
        <AbsoluteFill style={{ zIndex: 95, pointerEvents: "none" }}>
          {/* Title-safe box. */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: layout.safeWidth,
              height: layout.safeHeight,
              transform: "translate(-50%, -50%)",
              border: "2px dashed rgba(255,61,142,0.55)",
              borderRadius: 18,
            }}
          />
          {/* Caption baseline. */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: layout.captionBottom,
              height: 2,
              background: "rgba(80,215,232,0.6)",
            }}
          />
          {/*
            Shorts viewability marker. An impression counts once at least
            half the ad has been on screen for two continuous seconds, so
            the hook and the brand must both be legible above this line
            within the first 60 frames at 30 fps.
          */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: "50%",
              height: 2,
              background: "rgba(255,138,61,0.45)",
            }}
          />
        </AbsoluteFill>
      ) : null}

      <Soundtrack
        cut={cut}
        language={language}
        enableMusic={enableMusic}
        enableSoundEffects={enableSoundEffects}
        enableVoiceover={enableVoiceover}
      />
    </AbsoluteFill>
  );
};
