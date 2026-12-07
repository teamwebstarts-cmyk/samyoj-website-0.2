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
};

/**
 * Aspect-aware scene layout.
 *
 * We recompose instead of cropping. Landscape uses a two-column hero;
 * vertical stacks copy and product UI; square uses a compact stack. The
 * same components receive this object and choose their layout explicitly.
 */
export const getCanvasLayout = (
  aspect: Aspect,
  width: number,
  height: number
): CanvasLayout => {
  const scale = Math.min(width / 1920, height / 1080);

  if (aspect === "vertical") {
    return {
      aspect,
      width,
      height,
      scale: width / 1080,
      gutterX: 72,
      gutterY: 150,
      stacked: true,
      safeWidth: 900,
      safeHeight: 1500,
    };
  }

  if (aspect === "square") {
    return {
      aspect,
      width,
      height,
      scale: width / 1080,
      gutterX: 76,
      gutterY: 84,
      stacked: true,
      safeWidth: 920,
      safeHeight: 920,
    };
  }

  return {
    aspect,
    width,
    height,
    scale,
    gutterX: 150,
    gutterY: 112,
    stacked: false,
    safeWidth: 1620,
    safeHeight: 900,
  };
};

/** Scale a desktop design token into the current canvas. */
export const px = (value: number, layout: CanvasLayout): number =>
  Math.round(value * layout.scale);

export const headlineSize = (layout: CanvasLayout): number => {
  if (layout.aspect === "vertical") return 92;
  if (layout.aspect === "square") return 72;
  return 88;
};

export const displaySize = (layout: CanvasLayout): number => {
  if (layout.aspect === "vertical") return 116;
  if (layout.aspect === "square") return 94;
  return 128;
};

export const bodySize = (layout: CanvasLayout): number => {
  if (layout.aspect === "vertical") return 28;
  if (layout.aspect === "square") return 24;
  return 28;
};
