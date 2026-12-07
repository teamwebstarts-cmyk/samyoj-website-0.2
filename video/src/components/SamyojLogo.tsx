import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { brand, gradient } from "../brand/tokens";
import type { CanvasLayout } from "../layout";

type Variant = "mark" | "lockup" | "wordmark";

type Props = {
  layout: CanvasLayout;
  variant?: Variant;
  size?: number;
  /** If true, animate with a pop spring on mount. Caller must provide frame offset. */
  animate?: boolean;
  animationStart?: number;
  color?: "light" | "gradient";
};

export const SamyojLogo: React.FC<Props> = ({
  layout,
  variant = "lockup",
  size = 72,
  animate = false,
  animationStart = 0,
  color = "gradient",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scaledSize = Math.round(size * layout.scale);

  // Pop entrance: fast overshoot, brief. Total pop is ~0.5 s.
  const progress = animate
    ? interpolate(frame - animationStart, [0, Math.round(0.5 * fps)], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  // Slight scale overshoot handled via CSS scale-and-back without spring
  // (spring from remotion cannot be used in style directly on web — handled
  // by the parent). The parent pop() motion token drives the outer wrapper.
  const opacity = interpolate(progress, [0, 0.4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const markFill =
    color === "gradient"
      ? "url(#samyoj-mark-gradient)"
      : "rgba(255,255,255,0.95)";

  const gradientId = `samyoj-mark-gradient-${variant}-${color}`;

  const Mark = (
    <svg
      width={scaledSize}
      height={scaledSize}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block", flexShrink: 0, opacity }}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={brand.purple} />
          <stop offset="0.52" stopColor={brand.indigo} />
          <stop offset="1" stopColor={brand.pink} />
        </linearGradient>
      </defs>
      {/* Top conversation bubble — slightly larger, sits upper-left. */}
      <path
        d="M22 14h34c16.5 0 30 13.5 30 30s-13.5 30-30 30H40c-14 0-26-12-26-26V20c0-3.3 2.7-6 6-6Z"
        stroke={markFill}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bottom conversation bubble — reply, overlaps slightly. */}
      <path
        d="M44 32h14c14 0 26 12 26 26v20c0 3.3-2.7 6-6 6H44c-16.5 0-30-13.5-30-30s13.5-22 30-22Z"
        stroke={markFill}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (variant === "mark") return Mark;

  const wordmarkStyle: React.CSSProperties = {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 800,
    letterSpacing: "-0.055em",
    whiteSpace: "nowrap",
    ...(color === "gradient"
      ? {
          background: gradient.headlineOnDark,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }
      : { color: "rgba(255,255,255,0.97)" }),
  };

  if (variant === "wordmark") {
    return (
      <span
        style={{ ...wordmarkStyle, fontSize: scaledSize, opacity }}
      >
        Samyoj
      </span>
    );
  }

  // lockup: mark + name
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: Math.round(14 * layout.scale),
        opacity,
      }}
    >
      {Mark}
      <span
        style={{
          ...wordmarkStyle,
          fontSize: Math.round(scaledSize * 0.68),
        }}
      >
        Samyoj
      </span>
    </div>
  );
};
