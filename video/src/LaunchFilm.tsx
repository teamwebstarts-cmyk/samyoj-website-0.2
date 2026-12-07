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
  const { fps, width, height, durationInFrames: compositionLength } =
    useVideoConfig();

  const layout = useMemo(
    () => getCanvasLayout(aspect, width, height),
    [aspect, width, height]
  );
  const copy = useMemo(() => getFilmCopy(language), [language]);
  const scenes = getScenesForCut(cut);

  // Incoming scene begins this early, then fades in over ~0.3 s.
  const LEAD_IN = Math.round(0.22 * fps);
  // Outgoing scene lingers this long under the incoming one.
  const TAIL = Math.round(0.45 * fps);

  let cutPoint = 0;
  const sequences = scenes.map((scene, index) => {
    const nominal = Math.round(scene.durationInSeconds * fps);
    const isFirst = index === 0;
    const isLast = index === scenes.length - 1;

    const start = isFirst ? 0 : cutPoint - LEAD_IN;
    const end = isLast ? cutPoint + nominal : cutPoint + nominal + TAIL;
    // Never extend past the composition.
    const clampedEnd = Math.min(end, compositionLength);
    const length = Math.max(1, clampedEnd - start);

    cutPoint += nominal;

    const Component = SCENE_COMPONENTS[scene.id];

    return (
      <Sequence
        key={`${scene.id}-${index}`}
        from={start}
        durationInFrames={length}
        layout="none"
        name={`${String(index + 1).padStart(2, "0")} · ${scene.id}`}
      >
        <Component
          copy={copy[scene.id]}
          layout={layout}
          durationInFrames={length}
        />
      </Sequence>
    );
  });

  const totalDurationInFrames = cutPoint;

  return (
    <AbsoluteFill style={{ backgroundColor: dark.canvas }}>
      {sequences}

      {/* Subtle grain sits above scenes, below HUD and captions. */}
      <FilmGrain />

      {/* HUD rides above every scene. The bumper is too short for it. */}
      {cut !== "bumper" ? (
        <HUD layout={layout} totalDurationInFrames={totalDurationInFrames} />
      ) : null}

      {/* Review-only safe-area guides. Never enabled in exports. */}
      {showSafeArea ? (
        <AbsoluteFill style={{ zIndex: 95, pointerEvents: "none" }}>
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
