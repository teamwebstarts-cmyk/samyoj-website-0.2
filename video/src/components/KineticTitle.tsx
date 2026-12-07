import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { gradient, font, weight } from "../brand/tokens";
import { SPRING_ENTER, stagger } from "../brand/motion";
import type { CanvasLayout } from "../layout";

type Props = {
  text: string;
  /** Second part of the title rendered in the brand accent gradient. */
  accentText?: string;
  layout: CanvasLayout;
  fontSize: number;
  delay?: number;
  color?: string;
};

/**
 * Word-by-word spring reveal.
 *
 * Each word enters with a heavily damped spring shifted by STAGGER per
 * word. The accent sentence always starts on a new line and uses the
 * Samyoj headline gradient. All dimensions are aspect-aware so the same
 * copy cannot overflow when the composition is rendered as a Short.
 */
export const KineticTitle: React.FC<Props> = ({
  text,
  accentText,
  layout,
  fontSize,
  delay = 0,
  color = "rgba(248,250,255,0.97)",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scaledFontSize = Math.round(
    fontSize * layout.scale * layout.titleScale
  );
  const wordDuration = Math.round(0.55 * fps);

  const renderWords = (
    words: string[],
    isAccent: boolean,
    indexOffset: number
  ) =>
    words.map((word, i) => {
      const wordDelay = delay + stagger(indexOffset + i, fps, 0.075);
      const progress = spring({
        frame: frame - wordDelay,
        fps,
        config: SPRING_ENTER,
        durationInFrames: wordDuration,
      });

      const y = interpolate(progress, [0, 1], [30 * layout.scale, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const opacity = interpolate(progress, [0, 0.6], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      const baseStyle: React.CSSProperties = {
        display: "inline-block",
        marginRight: "0.22em",
        opacity,
        transform: `translateY(${y}px)`,
        willChange: "transform, opacity",
        overflowWrap: "anywhere",
      };

      if (isAccent) {
        return (
          <span
            key={`accent-${indexOffset + i}-${word}`}
            style={{
              ...baseStyle,
              background: gradient.headlineOnDark,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {word}
          </span>
        );
      }

      return (
        <span
          key={`word-${indexOffset + i}-${word}`}
          style={{
            ...baseStyle,
            color,
          }}
        >
          {word}
        </span>
      );
    });

  const split = (value: string): string[] =>
    Array.from(value.trim().split(/\s+/)).filter(Boolean);

  const mainWords = split(text);
  const accentWords = accentText ? split(accentText) : [];

  return (
    <div
      style={{
        width: "100%",
        maxWidth: Math.round(layout.contentMaxWidth * layout.scale),
        fontFamily: font.display,
        fontWeight: weight.extrabold,
        fontSize: scaledFontSize,
        lineHeight: layout.stacked ? 1.04 : 1.02,
        // Em tracking scales naturally with every composition and avoids
        // crushing large titles into an unreadable pixel value.
        letterSpacing: "-0.042em",
        textWrap: "balance",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "baseline",
        }}
      >
        {renderWords(mainWords, false, 0)}
        {accentWords.length > 0 ? (
          <>
            <div style={{ width: "100%", height: 0 }} />
            {renderWords(accentWords, true, mainWords.length)}
          </>
        ) : null}
      </div>
    </div>
  );
};
