import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneBackdrop } from "../components/SceneBackdrop";
import { SamyojLogo } from "../components/SamyojLogo";
import { Caption } from "../components/Caption";
import { dark, font, gradient, radius, weight } from "../brand/tokens";
import { SPRING_POP, EASE_IN_OUT } from "../brand/motion";
import type { SceneProps } from "./scene-types";

/**
 * Final card.
 *
 * No fade-out: the last frame must hold the logo, the domain and the CTA
 * cleanly, because that frame is what a paused or looping viewer sees.
 *
 * Timing is expressed as a fraction of the scene so the card still reads
 * in the 3-second bumper version, where every beat has to land twice as
 * fast as in the 6-second master.
 */
export const CTAScene: React.FC<SceneProps> = ({
  copy,
  layout,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;
  const stacked = layout.stacked;

  // A 3s bumper CTA has to be fully assembled by ~1.4s, a 6s master can
  // breathe. Scale every delay by the scene's share of the master slot.
  const pace = Math.min(1, durationInFrames / Math.round(6 * fps));
  const at = (seconds: number) => Math.round(seconds * pace * fps);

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
    frame: frame - at(0.9),
    fps,
    config: SPRING_POP,
    durationInFrames: Math.round(0.9 * fps),
  });

  const textIn = interpolate(frame, [at(0.45), at(1.05)], [0, 1], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const footnoteIn = interpolate(frame, [at(1.6), at(2.2)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  /**
   * Slow breathing glow on the CTA button once it has landed. A 4-second
   * period reads as alive without pulsing like a notification badge.
   */
  const glowPhase = Math.max(0, frame - at(1.8)) / fps;
  const glow = 0.42 + Math.sin((glowPhase / 4) * Math.PI * 2) * 0.12;

  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <SceneBackdrop layout={layout} variant="gradient" />

      {/* Brand halo behind the mark. */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "46%",
          width: Math.round((stacked ? 820 : 1000) * s),
          height: Math.round((stacked ? 820 : 640) * s),
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(122,59,255,0.32), rgba(255,61,142,0.09) 40%, transparent 70%)",
          filter: `blur(${Math.round(20 * s)}px)`,
          transform: "translate(-50%, -50%)",
          pointerEvents: "none",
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
            maxWidth: Math.round(layout.contentMaxWidth * s),
            fontFamily: font.display,
            fontWeight: weight.extrabold,
            fontSize: Math.round((stacked ? 92 : 104) * s * layout.titleScale),
            lineHeight: 0.98,
            letterSpacing: "-0.058em",
            background: gradient.headlineOnDark,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            opacity: textIn,
          }}
        >
          {copy.title}
        </div>

        {/* Positioning line. Never a performance claim. */}
        <div
          style={{
            marginTop: Math.round(18 * s),
            maxWidth: Math.round(760 * s),
            fontFamily: font.body,
            fontWeight: weight.medium,
            fontSize: Math.round((stacked ? 28 : 27) * s),
            lineHeight: 1.35,
            color: dark.textMuted,
            opacity: textIn,
          }}
        >
          Customer conversations, better connected.
        </div>

        <div
          style={{
            marginTop: Math.round(42 * s),
            display: "flex",
            flexDirection: stacked ? "column" : "row",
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
          {/* Domain box. */}
          <div
            style={{
              padding: `${Math.round(17 * s)}px ${Math.round(28 * s)}px`,
              borderRadius: radius.pill,
              border: "1.5px solid rgba(255,255,255,0.22)",
              background: "rgba(255,255,255,0.05)",
              fontFamily: font.display,
              fontWeight: weight.bold,
              fontSize: Math.round(26 * s),
              color: dark.text,
              letterSpacing: "-0.01em",
              whiteSpace: "nowrap",
            }}
          >
            samyoj.com
          </div>

          {/* Primary CTA, same gradient as every primary button on the site. */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: Math.round(12 * s),
              padding: `${Math.round(19 * s)}px ${Math.round(32 * s)}px`,
              borderRadius: radius.pill,
              background: gradient.button,
              boxShadow: `0 ${Math.round(16 * s)}px ${Math.round(
                44 * s
              )}px rgba(75,46,235,${glow.toFixed(3)})`,
              fontFamily: font.display,
              fontWeight: weight.bold,
              fontSize: Math.round(22 * s),
              color: "#FFFFFF",
              whiteSpace: "nowrap",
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

        {/*
          Verified footnote only. Source: samyoj.com/pricing, 07 Dec 2026.
          Hidden in the bumper, where there is no time to read it.
        */}
        {durationInFrames >= Math.round(4.5 * fps) ? (
          <div
            style={{
              marginTop: Math.round(24 * s),
              fontFamily: font.body,
              fontSize: Math.round(15 * s),
              color: "rgba(148,163,196,0.85)",
              opacity: footnoteIn,
            }}
          >
            WhatsApp from ₹799/month · Cancel anytime
          </div>
        ) : null}
      </div>

      <Caption text={copy.caption} layout={layout} />
    </AbsoluteFill>
  );
};
