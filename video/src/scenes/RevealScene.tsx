import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackdrop } from "../components/SceneBackdrop";
import { SamyojLogo } from "../components/SamyojLogo";
import { Caption } from "../components/Caption";
import { gradient, font, dark, weight } from "../brand/tokens";
import { EASE_IN_OUT, SPRING_POP, sceneFade } from "../brand/motion";
import type { SceneProps } from "./scene-types";

/** 5–9 s: logo reveal and approved Samyoj proposition. */
export const RevealScene: React.FC<SceneProps> = ({
  copy,
  layout,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;
  const fade = sceneFade({ frame, fps, durationInFrames });

  const pop = spring({
    frame,
    fps,
    config: SPRING_POP,
    durationInFrames: Math.round(0.9 * fps),
  });

  const ring = interpolate(
    frame,
    [0, Math.round(2.8 * fps)],
    [-36, 24],
    {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const tagline = interpolate(
    frame,
    [Math.round(0.65 * fps), Math.round(1.35 * fps)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <SceneBackdrop layout={layout} variant="gradient" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: `${layout.gutterY}px ${layout.gutterX}px`,
        }}
      >
        {/* Concentric orbits */}
        {[390, 285, 180].map((size, i) => (
          <div
            key={size}
            style={{
              position: "absolute",
              left: "50%",
              top: "48%",
              width: Math.round(size * s),
              height: Math.round(size * s),
              borderRadius: "50%",
              border: `1px solid rgba(${i === 0 ? "122,59,255" : "255,61,142"},${
                0.19 - i * 0.04
              })`,
              transform: `translate(-50%, -50%) rotate(${ring * (i % 2 ? -1 : 1)}deg)`,
            }}
          />
        ))}

        {/* Glow */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "48%",
            width: Math.round(520 * s),
            height: Math.round(520 * s),
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(122,59,255,0.32), transparent 68%)",
            filter: `blur(${Math.round(18 * s)}px)`,
            transform: "translate(-50%, -50%)",
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `scale(${interpolate(pop, [0, 1], [0.72, 1], {
              extrapolateLeft: "clamp",
            })})`,
            opacity: interpolate(pop, [0, 0.35], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <SamyojLogo
            layout={layout}
            variant="mark"
            size={layout.stacked ? 150 : 165}
            color="gradient"
          />

          <div
            style={{
              marginTop: Math.round(22 * s),
              fontFamily: font.display,
              fontWeight: weight.extrabold,
              fontSize: Math.round((layout.stacked ? 102 : 116) * s),
              lineHeight: 0.96,
              letterSpacing: "-0.065em",
              background: gradient.headlineOnDark,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {copy.title}
          </div>

          <div
            style={{
              marginTop: Math.round(24 * s),
              maxWidth: Math.round(980 * s),
              fontFamily: font.body,
              fontWeight: weight.medium,
              fontSize: Math.round(29 * s),
              lineHeight: 1.4,
              color: dark.textMuted,
              opacity: tagline,
              transform: `translateY(${interpolate(tagline, [0, 1], [20 * s, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}px)`,
            }}
          >
            {copy.accent}
          </div>

          <div
            style={{
              width: interpolate(tagline, [0, 1], [0, 270 * s], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              height: Math.round(4 * s),
              marginTop: Math.round(30 * s),
              borderRadius: 99,
              background: gradient.highlight,
            }}
          />
        </div>
      </div>

      <Caption text={copy.caption} layout={layout} exitAt={durationInFrames} />
    </AbsoluteFill>
  );
};
