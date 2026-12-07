import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { brand, font, weight, dark } from "../brand/tokens";
import type { CanvasLayout } from "../layout";

type Props = {
  layout: CanvasLayout;
  totalDurationInFrames: number;
};

/**
 * Global heads-up display: Samyoj bug + progress bar + timecode.
 *
 * Sits in the HUD layer above all scenes. Enters smoothly then stays
 * visible for the full film.
 */
export const HUD: React.FC<Props> = ({ layout, totalDurationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterDuration = Math.round(0.6 * fps);
  const enterProgress = interpolate(frame, [0, enterDuration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const progressFraction = frame / totalDurationInFrames;
  const timecodeSeconds = Math.floor(frame / fps);
  const timecodeFormatted = `0:${String(timecodeSeconds).padStart(2, "0")}`;

  const h = Math.round(44 * layout.scale);
  const top = Math.round(42 * layout.scale);
  const side = Math.round(60 * layout.scale);
  const gap = Math.round(22 * layout.scale);
  const logoSize = Math.round(24 * layout.scale);
  const textSize = Math.round(21 * layout.scale);
  const barHeight = Math.round(3 * layout.scale);

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: side,
        right: side,
        height: h,
        display: "flex",
        alignItems: "center",
        gap,
        opacity: enterProgress,
        zIndex: 80,
        pointerEvents: "none",
      }}
    >
      {/* Mini brand bug */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: Math.round(10 * layout.scale),
          flexShrink: 0,
          minWidth: Math.round(130 * layout.scale),
        }}
      >
        <svg
          width={logoSize}
          height={logoSize}
          viewBox="0 0 100 100"
          fill="none"
          style={{ display: "block" }}
        >
          <defs>
            <linearGradient id="hud-mark-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor={brand.purple} />
              <stop offset="1" stopColor={brand.pink} />
            </linearGradient>
          </defs>
          <path
            d="M22 14h34c16.5 0 30 13.5 30 30s-13.5 30-30 30H40c-14 0-26-12-26-26V20c0-3.3 2.7-6 6-6Z"
            stroke="url(#hud-mark-gradient)"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M44 32h14c14 0 26 12 26 26v20c0 3.3-2.7 6-6 6H44c-16.5 0-30-13.5-30-30s13.5-22 30-22Z"
            stroke="url(#hud-mark-gradient)"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </svg>
        <span
          style={{
            fontFamily: font.display,
            fontWeight: weight.bold,
            fontSize: textSize,
            color: "rgba(255,255,255,0.78)",
          }}
        >
          Samyoj
        </span>
      </div>

      {/* Progress track */}
      <div
        style={{
          flex: 1,
          height: barHeight,
          borderRadius: 10,
          background: "rgba(255,255,255,0.10)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progressFraction * 100}%`,
            height: "100%",
            borderRadius: 10,
            background: `linear-gradient(90deg, ${brand.indigo}, ${brand.purple}, ${brand.pink})`,
            boxShadow: `0 0 14px ${brand.purple}66`,
            transition: "none",
          }}
        />
      </div>

      {/* Timecode */}
      <span
        style={{
          fontFamily: font.display,
          fontWeight: weight.semibold,
          fontSize: Math.round(14 * layout.scale),
          color: dark.textMuted,
          minWidth: Math.round(50 * layout.scale),
          textAlign: "right",
          fontVariantNumeric: "tabular-nums",
          flexShrink: 0,
        }}
      >
        {timecodeFormatted}
      </span>
    </div>
  );
};
