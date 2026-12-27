import React, { createContext, useContext, useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { dark, font, weight } from "../brand/tokens";
import { EASE_IN_OUT } from "../brand/motion";
import type { CanvasLayout } from "../layout";

/* ------------------------------------------------------------------ *
 * Caption timing context
 *
 * Why this exists
 * ---------------
 * LaunchFilm overlaps adjacent scenes on purpose: the incoming scene
 * starts LEAD_IN frames early and the outgoing scene lingers for TAIL
 * frames underneath it, which turns every cut into a picture-to-picture
 * dissolve instead of a dip through the dark canvas.
 *
 * That overlap used to produce a visible artefact. A scene's caption was
 * timed against the EXTENDED sequence length, so the outgoing caption
 * was still at full opacity while the incoming caption had already
 * faded in. For roughly 0.2s at every scene boundary, two different
 * caption bars sat on screen at once, slightly offset.
 *
 * The provider hands each scene the nominal (pre-tail) length and the
 * lead-in size. The caption then finishes its fade-out before the next
 * scene starts fading in, so only one caption is ever readable.
 * ------------------------------------------------------------------ */

export type CaptionTiming = {
  /** Scene length before the dissolve tail is added. */
  nominalDurationInFrames: number;
  /** How early the next scene begins fading in. 0 for the last scene. */
  leadInFrames: number;
};

const CaptionTimingContext = createContext<CaptionTiming | null>(null);

export const CaptionTimingProvider: React.FC<{
  value: CaptionTiming;
  children: React.ReactNode;
}> = ({ value, children }) => {
  const { nominalDurationInFrames, leadInFrames } = value;
  const memo = useMemo<CaptionTiming>(
    () => ({ nominalDurationInFrames, leadInFrames }),
    [nominalDurationInFrames, leadInFrames]
  );
  return (
    <CaptionTimingContext.Provider value={memo}>
      {children}
    </CaptionTimingContext.Provider>
  );
};

type Props = {
  text: string;
  layout: CanvasLayout;
  /** Frame at which the caption appears, relative to the scene. */
  enterAt?: number;
  /**
   * Fallback exit frame, used only when the caption is rendered outside a
   * CaptionTimingProvider (a scene previewed on its own, or a still).
   */
  exitAt?: number;
};

/**
 * Burned-in caption bar.
 *
 * Why this exists: YouTube Masthead autoplays muted and a Shorts
 * impression counts after about two seconds on screen. The film must be
 * fully understandable with no audio at all, so every voice-over line
 * also appears here as text.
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
  const timing = useContext(CaptionTimingContext);

  const s = layout.scale;
  const stacked = layout.stacked;

  const fadeIn = Math.round(0.28 * fps);
  const fadeOut = Math.round(0.26 * fps);

  /**
   * Resolution order:
   *   1. The provider's nominal length minus the next scene's lead-in,
   *      which is the last frame where this caption is the only one.
   *      The final scene gets leadInFrames = 0 and a huge leave value,
   *      so the CTA caption holds to the last frame.
   *   2. The explicit exitAt prop.
   *   3. The composition length.
   */
  const resolvedLeave = (() => {
    if (timing) {
      if (timing.leadInFrames <= 0) return Number.MAX_SAFE_INTEGER;
      return Math.max(
        fadeIn + 2,
        timing.nominalDurationInFrames - timing.leadInFrames
      );
    }
    if (exitAt !== undefined) return exitAt;
    return durationInFrames;
  })();

  const holdsToEnd = resolvedLeave === Number.MAX_SAFE_INTEGER;

  // Guard against a scene shorter than its own fade pair.
  const fadeOutStart = Math.max(enterAt + fadeIn + 1, resolvedLeave - fadeOut);

  const opacity = holdsToEnd
    ? interpolate(frame, [enterAt, enterAt + fadeIn], [0, 1], {
        easing: EASE_IN_OUT,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(
        frame,
        [enterAt, enterAt + fadeIn, fadeOutStart, fadeOutStart + fadeOut],
        [0, 1, 1, 0],
        {
          easing: EASE_IN_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }
      );

  // Nothing to paint. Returning null keeps the DOM clean for the renderer.
  if (opacity <= 0.001) return null;

  const lift = interpolate(frame, [enterAt, enterAt + fadeIn], [10 * s, 0], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  /**
   * Vertical frames are narrow, so the caption needs a larger share of the
   * width or every line wraps into four. Landscape has room to spare and
   * reads better on a tighter measure.
   */
  const maxWidthRatio = stacked ? 0.86 : 0.64;
  const fontSize = Math.round((stacked ? 25 : 23) * s);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: layout.captionBottom,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 60,
        opacity,
        transform: `translateY(${lift}px)`,
      }}
    >
      <div
        style={{
          maxWidth: `${Math.round(maxWidthRatio * 100)}%`,
          padding: `${Math.round(13 * s)}px ${Math.round(26 * s)}px`,
          borderRadius: Math.round(14 * s),
          background: "rgba(6,9,20,0.74)",
          border: "1px solid rgba(255,255,255,0.09)",
          // Hairline highlight keeps the bar from merging into a dark scene.
          boxShadow:
            "0 18px 44px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.07)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          fontFamily: font.body,
          fontWeight: weight.semibold,
          fontSize,
          lineHeight: 1.38,
          letterSpacing: "-0.005em",
          color: dark.text,
          textAlign: "center",
          textWrap: "balance",
          // Hard stop at two lines. A third line would collide with the
          // Shorts overlay on vertical frames.
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {text}
      </div>
    </div>
  );
};
