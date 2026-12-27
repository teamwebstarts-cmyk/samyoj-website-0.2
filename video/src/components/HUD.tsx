import React, { useId } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { brand, font, weight, dark } from "../brand/tokens";
import type { CanvasLayout } from "../layout";

type Props = {
  layout: CanvasLayout;
  totalDurationInFrames: number;
};

/**
 * Global heads-up display: Samyoj bug, progress bar and timecode.
 *
 * The vertical version is deliberately quieter: it keeps only the mark
 * and progress line, because mobile platforms already place UI in the top
 * and lower-right edges. Landscape and square retain the wordmark/timecode.
 */
export const HUD: React.FC<Props> = ({ layout, totalDurationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reactId = useId().replace(/:/g, "");
  const gradientId = `hud-mark-gradient-${reactId}`;

  const enterDuration = Math.round(0.6 * fps);
  const enterProgress = interpolate(frame, [0, enterDuration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const denominator = Math.max(1, totalDurationInFrames - 1);
  const progressFraction = Math.max(0, Math.min(1, frame / denominator));
  const timecodeSeconds = Math.min(
    Math.floor(frame / fps),
    Math.ceil(totalDurationInFrames / fps)
  );
  const minutes = Math.floor(timecodeSeconds / 60);
  const seconds = timecodeSeconds % 60;
  const timecodeFormatted = `${minutes}:${String(seconds).padStart(2, "0")}`;

  const compact = layout.aspect === "vertical";
  const h = Math.round((compact ? 34 : 44) * layout.scale);
  const top = layout.hudTop;
  const side = Math.round((compact ? 54 : 60) * layout.scale);
  const gap = Math.round((compact ? 16 : 22) * layout.scale);
  const logoSize = Math.round((compact ? 25 : 24) * layout.scale);
  const textSize = Math.round(21 * layout.scale);
  const barHeight = Math.max(3, Math.round(3 * layout.scale));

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
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: Math.round(10 * layout.scale),
          flexShrink: 0,
          minWidth: compact ? undefined : Math.round(130 * layout.scale),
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
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <stop stopColor={brand.purple} />
              <stop offset="1" stopColor={brand.pink} />
            </linearGradient>
          </defs>
          <path
            d="M22 14h34c16.5 0 30 13.5 30 30s-13.5 30-30 30H40c-14 0-26-12-26-26V20c0-3.3 2.7-6 6-6Z"
            stroke={`url(#${gradientId})`}
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M44 32h14c14 0 26 12 26 26v20c0 3.3-2.7 6-6 6H44c-16.5 0-30-13.5-30-30s13.5-22 30-22Z"
            stroke={`url(#${gradientId})`}
            strokeWidth="9"
            strokeLinecap="round"
          />
        </svg>

        {!compact ? (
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
        ) : null}
      </div>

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
          }}
        />
      </div>

      {!compact ? (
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
      ) : null}
    </div>
  );
};
