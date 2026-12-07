import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { font, weight } from "../brand/tokens";
import { EASE_IN_OUT } from "../brand/motion";
import type { CanvasLayout } from "../layout";

type Props = {
  text: string;
  layout: CanvasLayout;
  /** Frame at which caption appears. */
  enterAt?: number;
  /** Frame at which caption starts to leave. Pass durationInFrames - fadeOut. */
  exitAt?: number;
};

/**
 * Burned-in caption bar.
 *
 * Positioned above the lower safe-area edge. Visible from the first
 * frame of its scene so muted autoplay (YouTube Masthead, Shorts) has
 * readable text at all times.
 */
export const Caption: React.FC<Props> = ({
  text,
  layout,
  enterAt = 0,
  exitAt,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeIn = Math.round(0.25 * fps);
  const fadeOut = Math.round(0.25 * fps);
  const leave = exitAt !== undefined ? exitAt : durationInFrames;

  const opacity = interpolate(
    frame,
    [enterAt, enterAt + fadeIn, leave - fadeOut, leave],
    [0, 1, 1, 0],
    {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const fontSize = Math.round(20 * layout.scale);
  const paddingX = Math.round(22 * layout.scale);
  const paddingY = Math.round(11 * layout.scale);
  const bottom = Math.round(44 * layout.scale);
  const radius = Math.round(12 * layout.scale);

  return (
    <div
      style={{
        position: "absolute",
        bottom,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        zIndex: 40,
        pointerEvents: "none",
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: Math.round(1320 * layout.scale),
          padding: `${paddingY}px ${paddingX}px`,
          background: "rgba(5, 7, 20, 0.70)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: radius,
          boxShadow: "0 10px 30px rgba(0,0,0,0.26)",
        }}
      >
        <span
          style={{
            display: "block",
            fontFamily: font.body,
            fontWeight: weight.semibold,
            fontSize,
            lineHeight: 1.4,
            color: "rgba(235,238,250,0.98)",
            textAlign: "center",
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};
