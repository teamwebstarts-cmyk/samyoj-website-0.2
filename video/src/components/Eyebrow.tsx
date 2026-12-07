import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { brand, font, tracking, weight } from "../brand/tokens";
import { EASE_OUT } from "../brand/motion";
import type { CanvasLayout } from "../layout";

type Props = {
  text: string;
  layout: CanvasLayout;
  delay?: number;
};

export const Eyebrow: React.FC<Props> = ({ text, layout, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = Math.round(0.55 * fps);
  const local = frame - delay;

  const progress = interpolate(local, [0, duration], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const ruleWidth = interpolate(progress, [0, 1], [0, 36 * layout.scale], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: Math.round(13 * layout.scale),
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [14 * layout.scale, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}px)`,
      }}
    >
      {/* Rule */}
      <div
        style={{
          width: ruleWidth,
          height: Math.round(3 * layout.scale),
          borderRadius: 10,
          background: `linear-gradient(90deg, ${brand.indigo}, ${brand.pink})`,
          flexShrink: 0,
        }}
      />
      {/* Label */}
      <span
        style={{
          fontFamily: font.display,
          fontWeight: weight.bold,
          fontSize: Math.round(17 * layout.scale),
          letterSpacing: tracking.wide,
          color: brand.purple,
          textTransform: "uppercase" as const,
        }}
      >
        {text}
      </span>
    </div>
  );
};
