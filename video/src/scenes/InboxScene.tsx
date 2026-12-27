import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackdrop } from "../components/SceneBackdrop";
import { Eyebrow } from "../components/Eyebrow";
import { KineticTitle } from "../components/KineticTitle";
import { BodyCopy } from "../components/BodyCopy";
import { Caption } from "../components/Caption";
import { ProductWindow } from "../components/ui/ProductWindow";
import { SharedInbox } from "../components/ui/SharedInbox";
import { SPRING_ENTER, glide, sceneFade } from "../brand/motion";
import type { SceneProps } from "./scene-types";

/** 9–16 s: real product pattern — a light Samyoj shared inbox. */
export const InboxScene: React.FC<SceneProps> = ({
  copy,
  layout,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;
  const fade = sceneFade({ frame, fps, durationInFrames });
  const stacked = layout.stacked;

  const windowEntrance = spring({
    frame: frame - Math.round(0.5 * fps),
    fps,
    config: SPRING_ENTER,
    durationInFrames: Math.round(0.8 * fps),
  });
  const camera = glide({
    frame,
    fps,
    delay: Math.round(2.0 * fps),
    durationInSeconds: 3.8,
    fromX: stacked ? 0 : 16 * s,
    toX: stacked ? 0 : -18 * s,
    fromY: stacked ? 8 * s : 0,
    toY: stacked ? -10 * s : 0,
    fromScale: 1,
    toScale: 1.025,
  });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <SceneBackdrop layout={layout} variant="dark" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: `${layout.gutterY}px ${layout.gutterX}px`,
          display: "grid",
          gridTemplateRows: stacked ? "auto 1fr" : "auto 1fr",
          gap: Math.round((stacked ? 46 : 34) * s),
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: stacked ? "1fr" : "1.15fr 0.85fr",
            alignItems: "end",
            gap: Math.round(80 * s),
          }}
        >
          <div>
            <Eyebrow text={copy.eyebrow ?? ""} layout={layout} delay={Math.round(0.05 * fps)} />
            <div style={{ height: Math.round(18 * s) }} />
            <KineticTitle
              text={copy.title}
              accentText={copy.accent}
              layout={layout}
              fontSize={stacked ? 64 : 60}
              delay={Math.round(0.15 * fps)}
            />
          </div>
          {copy.body ? (
            <BodyCopy
              text={copy.body}
              layout={layout}
              fontSize={stacked ? 24 : 22}
              delay={Math.round(0.55 * fps)}
              maxWidth={600}
            />
          ) : null}
        </div>

        <div
          style={{
            minHeight: 0,
            ...camera,
            opacity: interpolate(windowEntrance, [0, 0.5], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <ProductWindow
            layout={layout}
            title="Samyoj / Shared Inbox"
            statusLabel="Connected"
            width="100%"
            height="100%"
            style={{
              transform: `translateY(${interpolate(
                windowEntrance,
                [0, 1],
                [60 * s, 0],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              )}px)`,
            }}
          >
            <SharedInbox
              layout={layout}
              startFrame={Math.round(0.9 * fps)}
              compact={layout.aspect !== "landscape"}
            />
          </ProductWindow>
        </div>
      </div>

      <Caption text={copy.caption} layout={layout} exitAt={durationInFrames} />
    </AbsoluteFill>
  );
};
