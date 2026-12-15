import type { Aspect } from "./types";

export type CanvasLayout = {
  aspect: Aspect;
  width: number;
  height: number;
  /** Scale relative to the 1920x1080 design canvas. */
  scale: number;
  gutterX: number;
  gutterY: number;
  /** True when the scene must stack copy over product UI. */
  stacked: boolean;
  /** Central safe zone. Kept clear for Shorts overlays and mobile crops. */
  safeWidth: number;
  safeHeight: number;
  /**
   * Distance from the bottom edge to the caption bar, in real pixels.
   *
   * This is NOT a scaled design value. Each platform covers a different
   * amount of the lower frame with its own chrome:
   *   - Shorts / Reels: handle, caption text and CTA button occupy roughly
   *     the lower 300-360px of a 1920-tall frame.
   *   - Square feed posts: the caption area is smaller but still present.
   *   - Landscape: only the player scrubber, which auto-hides.
   */
  captionBottom: number;
  /** Distance from the top edge to the HUD, in real pixels. */
  hudTop: number;
  /** Maximum comfortable measure for body copy, in design pixels. */
  contentMaxWidth: number;
  /**
   * Extra multiplier applied to display type only. Vertical frames are
   * viewed on a phone held close, so headlines can run slightly larger
   * relative to the frame without losing their premium proportions.
   */
  titleScale: number;
};

/**
 * Classify a canvas by its real pixel ratio.
 *
 * Deriving this from width/height rather than from the `aspect` prop means
 * the layout is always correct for the frame actually being rendered, even
 * if someone edits the prop in the Studio sidebar.
 */
const classify = (width: number, height: number): Aspect => {
  const ratio = width / height;
  if (ratio > 1.2) return "landscape";
  if (ratio < 0.85) return "vertical";
  return "square";
};

/**
 * Aspect-aware scene layout.
 *
 * We recompose instead of cropping. Landscape uses a two-column hero;
 * vertical stacks copy over product UI; square uses a compact stack. The
 * same components receive this object and choose their layout explicitly,
 * so no frame is ever a centre-crop of another frame.
 *
 * The `requestedAspect` argument is kept for call-site readability but the
 * returned layout always reflects the true canvas.
 */
export const getCanvasLayout = (
  requestedAspect: Aspect,
  width: number,
  height: number
): CanvasLayout => {
  const aspect = classify(width, height);

  if (aspect === "vertical") {
    const scale = width / 1080;
    return {
      aspect,
      width,
      height,
      scale,
      gutterX: Math.round(72 * scale),
      gutterY: Math.round(190 * scale),
      stacked: true,
      safeWidth: Math.round(900 * scale),
      safeHeight: Math.round(1420 * scale),
      // Clears the Shorts / Reels lower overlay.
      captionBottom: Math.round(height * 0.17),
      hudTop: Math.round(height * 0.055),
      contentMaxWidth: 900,
      titleScale: 1.04,
    };
  }

  if (aspect === "square") {
    const scale = width / 1080;
    return {
      aspect,
      width,
      height,
      scale,
      gutterX: Math.round(76 * scale),
      gutterY: Math.round(92 * scale),
      stacked: true,
      safeWidth: Math.round(920 * scale),
      safeHeight: Math.round(920 * scale),
      captionBottom: Math.round(height * 0.085),
      hudTop: Math.round(height * 0.045),
      contentMaxWidth: 880,
      titleScale: 1,
    };
  }

  const scale = Math.min(width / 1920, height / 1080);
  return {
    aspect,
    width,
    height,
    scale,
    gutterX: Math.round(150 * scale),
    gutterY: Math.round(112 * scale),
    stacked: false,
    safeWidth: Math.round(1620 * scale),
    safeHeight: Math.round(880 * scale),
    captionBottom: Math.round(height * 0.055),
    hudTop: Math.round(height * 0.042),
    contentMaxWidth: 1360,
    titleScale: 1,
  };
};

/**
 * Convenience for scenes that need to know whether they are rendering the
 * wide two-column composition without repeating the string comparison.
 */
export const isWide = (layout: CanvasLayout): boolean =>
  layout.aspect === "landscape";
