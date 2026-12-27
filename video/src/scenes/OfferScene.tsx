import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackdrop } from "../components/SceneBackdrop";
import { Eyebrow } from "../components/Eyebrow";
import { KineticTitle } from "../components/KineticTitle";
import { Caption } from "../components/Caption";
import { PricingCards } from "../components/ui/PricingCards";
import { dark, font, weight } from "../brand/tokens";
import { sceneFade } from "../brand/motion";
import type { SceneProps } from "./scene-types";

/** 36–42 s: verified trial and plan pricing from samyoj.com/pricing. */
export const OfferScene: React.FC<SceneProps> = ({
  copy,
  layout,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;
  const fade = sceneFade({ frame, fps, durationInFrames });
  const stacked = layout.stacked;

  const noteOpacity = interpolate(
    frame,
    [Math.round(1.6 * fps), Math.round(2.2 * fps)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <SceneBackdrop layout={layout} variant="dark-vibrant" />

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
          <div style={{ height: Math.round(18 * s) }} />
          <div style={{ display: "flex", justifyContent: stacked ? "flex-start" : "center" }}>
            <KineticTitle
              text={copy.title}
              accentText={copy.accent}
              layout={layout}
              fontSize={stacked ? 66 : 62}
              delay={Math.round(0.15 * fps)}
            />
          </div>
        </div>

        <div style={{ marginTop: Math.round((stacked ? 38 : 48) * s) }}>
          <PricingCards layout={layout} startFrame={Math.round(0.65 * fps)} />
        </div>

        <div
          style={{
            marginTop: Math.round(24 * s),
            textAlign: "center",
            fontFamily: font.body,
            fontWeight: weight.medium,
            fontSize: Math.round(16 * s),
            lineHeight: 1.5,
            color: dark.textMuted,
            opacity: noteOpacity,
          }}
        >
          Meta message charges billed at actuals · No Samyoj markup · Prices before GST
        </div>
      </div>

      <Caption text={copy.caption} layout={layout} exitAt={durationInFrames} />
    </AbsoluteFill>
  );
};
