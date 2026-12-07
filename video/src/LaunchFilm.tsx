import React from "react";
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
 * One scene tree serves every cut, aspect ratio and language. Scenes are
 * laid out with <Sequence from={runningOffset}> so each child's
 * useCurrentFrame() re-bases to 0 at its own start, which keeps every
 * scene component independent of where it sits in the timeline.
 *
 * Scenes overlap by OVERLAP frames. Each scene fades itself in and out via
 * sceneFade(), so the overlap produces a true cross-dissolve rather than a
 * hard cut, without needing a transition package.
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
  const { fps, width, height } = useVideoConfig();
  const layout = getCanvasLayout(aspect, width, height);
  const copy = getFilmCopy(language);
  const scenes = getScenesForCut(cut);

  const OVERLAP = Math.round(0.22 * fps);

  let runningOffset = 0;
  const sequences = scenes.map((scene) => {
    const durationInFrames = Math.round(scene.durationInSeconds * fps);
    const from = runningOffset;
    runningOffset += durationInFrames;

    const Component = SCENE_COMPONENTS[scene.id];

    return (
      <Sequence
        key={`${scene.id}-${from}`}
        from={Math.max(0, from - (from === 0 ? 0 : OVERLAP))}
        durationInFrames={durationInFrames + (from === 0 ? 0 : OVERLAP)}
        layout="none"
        name={scene.id}
      >
        <Component
          copy={copy[scene.id]}
          layout={layout}
          durationInFrames={durationInFrames + (from === 0 ? 0 : OVERLAP)}
        />
      </Sequence>
    );
  });

  const totalDurationInFrames = runningOffset;

  return (
    <AbsoluteFill style={{ backgroundColor: dark.canvas }}>
      {sequences}

      {/* HUD rides above every scene for the full duration. */}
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
