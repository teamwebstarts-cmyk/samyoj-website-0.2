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
  /** Frame at which caption starts to leave. Pass durationInFrames. */
  exitAt?: number;
};

/**
 * Burned-in caption bar.
 *
 * Why this exists: YouTube Masthead autoplays muted and a Shorts
 * impression is counted after about two seconds on screen. The film must
 * therefore be fully understandable with no audio at all, so every
 * voice-over line also appears here as text.
 *
 * Positioning uses layout.captionBottom rather than a scaled design
 * value, because the amount of lower frame covered by platform chrome
 * differs per aspect ratio, not per design scale.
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

  // Guard against a scene shorter than its own fade pair.
  const fadeOutStart = Math.max(enterAt + fadeIn + 1, leave - fadeOut);

  const opacity = interpolate(
    frame,
    [enterAt, enterAt + fadeIn, fadeOutStart, leave],
    [0, 1, 1, 0],
    {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // A caption that is pinned to the bottom reads as an afterthought. A
  // few pixels of lift as it fades in makes it feel part of the film.
  const lift = interpolate(
    frame,
    [enterAt, enterAt + fadeIn],
    [10 * layout.scale, 0],
    {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const fontSize = Math.round(
    (layout.stacked ? 23 : 21) * layout.scale
  );
  const paddingX = Math.round(24 * layout.scale);
  const paddingY = Math.round(12 * layout.scale);

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom: layout.captionBottom,
        transform: `translate(-50%, ${lift}px)`,
        maxWidth: Math.round(layout.width * 0.78),
        padding: `${paddingY}px ${paddingX}px`,
        borderRadius: Math.round(14 * layout.scale),
        border: "1px solid rgba(255,255,255,0.09)",
        background: "rgba(6, 9, 20, 0.70)",
        boxShadow: `0 ${Math.round(14 * layout.scale)}px ${Math.round(
          40 * layout.scale
        )}px rgba(0,0,0,0.26)`,
        backdropFilter: "blur(14px)",
        fontFamily: font.body,
        fontWeight: weight.semibold,
        fontSize,
        lineHeight: 1.38,
        letterSpacing: "0.002em",
        color: "#ECEFFA",
        textAlign: "center",
        textWrap: "balance",
        opacity,
        zIndex: 60,
      }}
    >
      {text}
    </div>
  );
};
