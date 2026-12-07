import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { gradient, font, weight } from "../brand/tokens";
import { EASE_OUT, SPRING_ENTER, stagger } from "../brand/motion";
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
 * Each word enters with a heavy-damped spring shifted by STAGGER per word.
 * The accent words are painted with the headline gradient via background-clip.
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

  const scaledFontSize = Math.round(fontSize * layout.scale);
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
        marginRight: `${0.22}em`,
        opacity,
        transform: `translateY(${y}px)`,
        willChange: "transform, opacity",
      };

      if (isAccent) {
        return (
          <span
            key={`accent-${i}`}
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
          key={`word-${i}`}
          style={{
            ...baseStyle,
            color,
          }}
        >
          {word}
        </span>
      );
    });

  const mainWords = text.split(" ");
  const accentWords = accentText ? accentText.split(" ") : [];

  return (
    <div
      style={{
        fontFamily: font.display,
        fontWeight: weight.extrabold,
        fontSize: scaledFontSize,
        lineHeight: 1.03,
        letterSpacing: `${-0.04 * scaledFontSize}px`,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap" as const,
          alignItems: "baseline",
        }}
      >
        {renderWords(mainWords, false, 0)}
        {accentWords.length > 0 && (
          <>
            {/* Force break before accent line so it reads as a subline. */}
            <div style={{ width: "100%", height: 0 }} />
            {renderWords(accentWords, true, mainWords.length)}
          </>
        )}
      </div>
    </div>
  );
};
