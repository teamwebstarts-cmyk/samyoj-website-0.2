import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackdrop } from "../components/SceneBackdrop";
import { SamyojLogo } from "../components/SamyojLogo";
import { Caption } from "../components/Caption";
import { dark, font, gradient, radius, shadow, weight } from "../brand/tokens";
import { SPRING_POP, EASE_IN_OUT } from "../brand/motion";
import type { SceneProps } from "./scene-types";

/**
 * Final card. No fade out: the last frame must hold the domain cleanly,
 * so the scene only fades in.
 */
export const CTAScene: React.FC<SceneProps> = ({
  copy,
  layout,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;

  const fadeIn = interpolate(frame, [0, Math.round(0.3 * fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const logoPop = spring({
    frame,
    fps,
    config: SPRING_POP,
    durationInFrames: Math.round(0.9 * fps),
  });

  const buttonPop = spring({
    frame: frame - Math.round(0.9 * fps),
    fps,
    config: SPRING_POP,
    durationInFrames: Math.round(0.9 * fps),
  });

  const textIn = interpolate(
    frame,
    [Math.round(0.45 * fps), Math.round(1.05 * fps)],
    [0, 1],
    { easing: EASE_IN_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Gentle breathing glow on the button after it lands.
  const glowPhase = Math.max(0, frame - Math.round(1.8 * fps)) / fps;
  const glow = 0.42 + Math.sin(glowPhase * Math.PI) * 0.12;

  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <SceneBackdrop layout={layout} variant="gradient" />

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "46%",
          width: Math.round(1000 * s),
          height: Math.round(640 * s),
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(122,59,255,0.32), rgba(255,61,142,0.09) 40%, transparent 70%)",
          filter: `blur(${Math.round(20 * s)}px)`,
          transform: "translate(-50%, -50%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: `${layout.gutterY}px ${layout.gutterX}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(logoPop, [0, 1], [0.7, 1], {
              extrapolateLeft: "clamp",
            })})`,
            opacity: interpolate(logoPop, [0, 0.35], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <SamyojLogo layout={layout} variant="mark" size={140} />
        </div>

        <div
          style={{
            marginTop: Math.round(24 * s),
            fontFamily: font.display,
            fontWeight: weight.extrabold,
            fontSize: Math.round((layout.stacked ? 92 : 104) * s),
            lineHeight: 0.98,
            letterSpacing: "-0.06em",
            background: gradient.headlineOnDark,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            opacity: textIn,
          }}
        >
          {copy.title}
        </div>

        <div
          style={{
            marginTop: Math.round(18 * s),
            fontFamily: font.body,
            fontWeight: weight.medium,
            fontSize: Math.round(27 * s),
            color: dark.textMuted,
            opacity: textIn,
          }}
        >
          {copy.eyebrow
            ? copy.eyebrow.charAt(0) + copy.eyebrow.slice(1).toLowerCase()
            : ""}
        </div>

        <div
          style={{
            marginTop: Math.round(42 * s),
            display: "flex",
            flexDirection: layout.aspect === "vertical" ? "column" : "row",
            alignItems: "center",
            gap: Math.round(18 * s),
            opacity: interpolate(buttonPop, [0, 0.35], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `scale(${interpolate(buttonPop, [0, 1], [0.82, 1], {
              extrapolateLeft: "clamp",
            })})`,
          }}
        >
          {/* Domain box */}
          <div
            style={{
              padding: `${Math.round(17 * s)}px ${Math.round(28 * s)}px`,
              borderRadius: radius.pill,
              border: `1.5px solid rgba(255,255,255,0.22)`,
              background: "rgba(255,255,255,0.05)",
              fontFamily: font.display,
              fontWeight: weight.bold,
              fontSize: Math.round(26 * s),
              color: dark.text,
              letterSpacing: "-0.01em",
            }}
          >
            samyoj.com
          </div>

          {/* Primary CTA, same gradient as every primary button on the site */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: Math.round(12 * s),
              padding: `${Math.round(19 * s)}px ${Math.round(32 * s)}px`,
              borderRadius: radius.pill,
              background: gradient.button,
              boxShadow: `0 ${Math.round(16 * s)}px ${Math.round(44 * s)}px rgba(75,46,235,${glow})`,
              fontFamily: font.display,
              fontWeight: weight.bold,
              fontSize: Math.round(22 * s),
              color: "#FFFFFF",
            }}
          >
            Start 14-day free trial
            <svg
              width={Math.round(22 * s)}
              height={Math.round(22 * s)}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </div>
        </div>

        <div
          style={{
            marginTop: Math.round(24 * s),
            fontFamily: font.body,
            fontSize: Math.round(15 * s),
            color: "rgba(148,163,196,0.85)",
            opacity: interpolate(
              frame,
              [Math.round(1.6 * fps), Math.round(2.2 * fps)],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            ),
          }}
        >
          WhatsApp from ₹799/month · Cancel anytime
        </div>
      </div>

      <Caption text={copy.caption} layout={layout} exitAt={durationInFrames + fps} />
      {/* shadow token retained for future end-card variants */}
      <span style={{ display: "none", boxShadow: shadow.glow }} />
    </AbsoluteFill>
  );
};
