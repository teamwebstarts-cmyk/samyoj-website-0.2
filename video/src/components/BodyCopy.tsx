import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { font, weight, dark } from "../brand/tokens";
import { EASE_OUT } from "../brand/motion";
import type { CanvasLayout } from "../layout";

type Props = {
  text: string;
  layout: CanvasLayout;
  fontSize?: number;
  delay?: number;
  maxWidth?: number;
  color?: string;
};

export const BodyCopy: React.FC<Props> = ({
  text,
  layout,
  fontSize = 28,
  delay = 0,
  maxWidth = 760,
  color = dark.textMuted,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = Math.round(0.65 * fps);
  const local = frame - delay;

  const progress = interpolate(local, [0, duration], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <p
      style={{
        fontFamily: font.body,
        fontWeight: weight.regular,
        fontSize: Math.round(fontSize * layout.scale),
        lineHeight: 1.55,
        maxWidth: Math.round(maxWidth * layout.scale),
        color,
        margin: 0,
        opacity: progress,
        transform: `translateY(${interpolate(
          progress,
          [0, 1],
          [18 * layout.scale, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }
        )}px)`,
      }}
    >
      {text}
    </p>
  );
};
