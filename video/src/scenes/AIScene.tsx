import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackdrop } from "../components/SceneBackdrop";
import { Eyebrow } from "../components/Eyebrow";
import { KineticTitle } from "../components/KineticTitle";
import { BodyCopy } from "../components/BodyCopy";
import { Caption } from "../components/Caption";
import { ProductWindow } from "../components/ui/ProductWindow";
import { ConversationPanel } from "../components/ui/ConversationPanel";
import { StatusPill } from "../components/ui/StatusPill";
import { SPRING_CHIP, SPRING_ENTER, sceneFade } from "../brand/motion";
import type { SceneProps } from "./scene-types";

/** 16–23 s: business-trained assistant, with human control visible. */
export const AIScene: React.FC<SceneProps> = ({
  copy,
  layout,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;
  const stacked = layout.stacked;
  const fade = sceneFade({ frame, fps, durationInFrames });

  const panel = spring({
    frame: frame - Math.round(0.3 * fps),
    fps,
    config: SPRING_ENTER,
    durationInFrames: Math.round(0.8 * fps),
  });

  const chip = spring({
    frame: frame - Math.round(2.2 * fps),
    fps,
    config: SPRING_CHIP,
  });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <SceneBackdrop layout={layout} variant="dark-vibrant" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: `${layout.gutterY}px ${layout.gutterX}px`,
          display: "grid",
          gridTemplateColumns: stacked ? "1fr" : "0.78fr 1.22fr",
          gridTemplateRows: stacked ? "auto 1fr" : "1fr",
          gap: Math.round((stacked ? 44 : 86) * s),
          alignItems: "center",
        }}
      >
        <div>
          <Eyebrow text={copy.eyebrow ?? ""} layout={layout} delay={Math.round(0.05 * fps)} />
          <div style={{ height: Math.round(20 * s) }} />
          <KineticTitle
            text={copy.title}
            accentText={copy.accent}
            layout={layout}
            fontSize={stacked ? 66 : 66}
            delay={Math.round(0.15 * fps)}
          />
          {copy.body ? (
            <>
              <div style={{ height: Math.round(24 * s) }} />
              <BodyCopy
                text={copy.body}
                layout={layout}
                fontSize={stacked ? 24 : 23}
                delay={Math.round(0.6 * fps)}
                maxWidth={650}
              />
            </>
          ) : null}

          <div
            style={{
              display: "flex",
              gap: Math.round(10 * s),
              flexWrap: "wrap",
              marginTop: Math.round(26 * s),
              opacity: interpolate(chip, [0, 0.4], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `scale(${interpolate(chip, [0, 1], [0.84, 1], {
                extrapolateLeft: "clamp",
              })})`,
              transformOrigin: "left center",
            }}
          >
            <StatusPill label="AI ON" tone="success" scale={s} />
            <StatusPill label="HUMAN CAN TAKE OVER" tone="brand" scale={s} />
            <StatusPill label="REPLIES IN HINGLISH" tone="info" scale={s} />
          </div>
        </div>

        <div
          style={{
            height: stacked ? Math.round(820 * s) : Math.round(720 * s),
            opacity: interpolate(panel, [0, 0.5], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translateX(${interpolate(panel, [0, 1], [70 * s, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}px)`,
          }}
        >
          <ProductWindow
            layout={layout}
            title="Samyoj / AI-assisted conversation"
            statusLabel="AI assistant on"
            height="100%"
          >
            <ConversationPanel layout={layout} startFrame={Math.round(0.8 * fps)} />
          </ProductWindow>
        </div>
      </div>

      <Caption text={copy.caption} layout={layout} exitAt={durationInFrames} />
    </AbsoluteFill>
  );
};
