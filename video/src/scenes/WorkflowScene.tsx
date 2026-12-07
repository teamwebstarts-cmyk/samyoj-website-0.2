import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackdrop } from "../components/SceneBackdrop";
import { Eyebrow } from "../components/Eyebrow";
import { KineticTitle } from "../components/KineticTitle";
import { Caption } from "../components/Caption";
import { WorkflowFlow } from "../components/ui/WorkflowFlow";
import { ProductWindow } from "../components/ui/ProductWindow";
import { LeadContextCard } from "../components/ui/LeadContextCard";
import { SPRING_ENTER, sceneFade } from "../brand/motion";
import type { SceneProps } from "./scene-types";

/**
 * 23–30 s: three-step workflow, then a context card slides in to prove
 * the outcome is visible in product rather than only in an abstract diagram.
 */
export const WorkflowScene: React.FC<SceneProps> = ({
  copy,
  layout,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;
  const fade = sceneFade({ frame, fps, durationInFrames });
  const stacked = layout.stacked;

  const contextAt = Math.round(4.0 * fps);
  const contextEntrance = spring({
    frame: frame - contextAt,
    fps,
    config: SPRING_ENTER,
    durationInFrames: Math.round(0.8 * fps),
  });
  const flowOut = interpolate(frame, [contextAt - 5, contextAt + 12], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <SceneBackdrop layout={layout} variant="dark" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: `${layout.gutterY}px ${layout.gutterX}px`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: stacked ? "left" : "center" }}>
          <div style={{ display: "flex", justifyContent: stacked ? "flex-start" : "center" }}>
            <Eyebrow text={copy.eyebrow ?? ""} layout={layout} delay={Math.round(0.05 * fps)} />
          </div>
          <div style={{ height: Math.round(20 * s) }} />
          <div style={{ display: "flex", justifyContent: stacked ? "flex-start" : "center" }}>
            <KineticTitle
              text={copy.title}
              accentText={copy.accent}
              layout={layout}
              fontSize={stacked ? 70 : 66}
              delay={Math.round(0.15 * fps)}
            />
          </div>
        </div>

        <div
          style={{
            position: "relative",
            marginTop: Math.round((stacked ? 54 : 70) * s),
            minHeight: Math.round((stacked ? 760 : 360) * s),
          }}
        >
          <div style={{ opacity: flowOut }}>
            <WorkflowFlow layout={layout} startFrame={Math.round(0.85 * fps)} />
          </div>

          <div
            style={{
              position: "absolute",
              left: stacked ? 0 : "50%",
              top: 0,
              width: stacked ? "100%" : Math.round(820 * s),
              height: Math.round((stacked ? 760 : 500) * s),
              opacity: interpolate(contextEntrance, [0, 0.5], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate(${stacked ? 0 : "-50%"}, ${interpolate(
                contextEntrance,
                [0, 1],
                [40 * s, -40 * s],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              )}px)`,
            }}
          >
            <ProductWindow
              layout={layout}
              title="Samyoj / Contact context"
              statusLabel="Owner assigned"
              height="100%"
            >
              <LeadContextCard layout={layout} startFrame={contextAt + 5} />
            </ProductWindow>
          </div>
        </div>
      </div>

      <Caption text={copy.caption} layout={layout} exitAt={durationInFrames} />
    </AbsoluteFill>
  );
};
