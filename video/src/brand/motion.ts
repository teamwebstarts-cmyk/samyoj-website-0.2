/**
 * The Samyoj motion system.
 *
 * Premium motion is mostly restraint: a small number of curves, reused
 * everywhere. Four tokens cover the entire film. Do not add a fifth
 * curve without removing one.
 *
 * Rules that this file enforces by construction:
 *   1. Every animated value derives from useCurrentFrame().
 *   2. interpolate() is the default. spring() is only for entrances,
 *      hard accents and scale impacts where overshoot is the intent.
 *   3. Every interpolate() that maps to a bounded value is clamped.
 *   4. Durations are expressed in seconds and multiplied by fps, never
 *      hardcoded as frame counts that assume 30fps.
 */
import { Easing, interpolate, spring } from "remotion";

/* ------------------------------------------------------------------ *
 * Curves
 * ------------------------------------------------------------------ */

/**
 * Crisp UI ease-out. Fast start, long settle. This is the single curve
 * used for almost every entrance that is not a spring.
 */
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

/** Symmetric curve for camera moves and crossfades. */
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

/** Fast, decisive exit. Exits are always shorter than entrances. */
export const EASE_IN = Easing.bezier(0.5, 0, 0.9, 0.3);

/* ------------------------------------------------------------------ *
 * Spring configurations
 * ------------------------------------------------------------------ */

/**
 * `enter`: heavily damped, no visible overshoot. Text lines, cards,
 * list rows. If in doubt, use this.
 */
export const SPRING_ENTER = {
  damping: 200,
  stiffness: 120,
  mass: 0.9,
} as const;

/**
 * `pop`: light overshoot for hard accents. Budget for the whole film is
 * three uses: the logo reveal, the CTA button and the price badge.
 */
export const SPRING_POP = {
  damping: 14,
  stiffness: 180,
  mass: 0.7,
} as const;

/** Softer pop for UI chips and badges inside product frames. */
export const SPRING_CHIP = {
  damping: 18,
  stiffness: 150,
  mass: 0.6,
} as const;

/* ------------------------------------------------------------------ *
 * Timing helpers
 * ------------------------------------------------------------------ */

/** Convert seconds to frames for the current composition. */
export const sec = (seconds: number, fps: number): number =>
  Math.round(seconds * fps);

/** Standard stagger between sibling elements, in frames. */
export const stagger = (index: number, fps: number, step = 0.07): number =>
  Math.round(index * step * fps);

/* ------------------------------------------------------------------ *
 * Motion tokens
 * ------------------------------------------------------------------ */

type EnterOptions = {
  frame: number;
  fps: number;
  /** Frames to wait before the animation starts. */
  delay?: number;
  /** Distance travelled, in px at 1920x1080. */
  distance?: number;
  /** Direction of travel. */
  from?: "bottom" | "top" | "left" | "right";
};

export type MotionStyle = {
  opacity: number;
  transform: string;
};

/**
 * `enter`: the default entrance. Damped spring, slight travel, no
 * overshoot. Returns a style object ready to spread.
 */
export const enter = ({
  frame,
  fps,
  delay = 0,
  distance = 36,
  from = "bottom",
}: EnterOptions): MotionStyle => {
  const progress = spring({
    frame: frame - delay,
    fps,
    config: SPRING_ENTER,
    durationInFrames: Math.round(0.75 * fps),
  });

  const travel = interpolate(progress, [0, 1], [distance, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const axis =
    from === "bottom" || from === "top"
      ? `translateY(${from === "bottom" ? travel : -travel}px)`
      : `translateX(${from === "right" ? travel : -travel}px)`;

  return {
    opacity: interpolate(progress, [0, 0.6], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    transform: axis,
  };
};

/**
 * `pop`: spring with overshoot. Scale impact for the logo, the CTA and
 * the price badge only.
 */
export const pop = ({
  frame,
  fps,
  delay = 0,
  startScale = 0.72,
}: {
  frame: number;
  fps: number;
  delay?: number;
  startScale?: number;
}): MotionStyle => {
  const progress = spring({
    frame: frame - delay,
    fps,
    config: SPRING_POP,
  });

  const scale = interpolate(progress, [0, 1], [startScale, 1], {
    extrapolateLeft: "clamp",
  });

  return {
    opacity: interpolate(progress, [0, 0.4], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    transform: `scale(${scale})`,
  };
};

/**
 * `glide`: slow, eased camera move across a product frame. Minimum
 * duration is 20 frames so it never reads as a jump cut.
 */
export const glide = ({
  frame,
  fps,
  delay = 0,
  durationInSeconds = 2,
  fromX = 0,
  toX = 0,
  fromY = 0,
  toY = 0,
  fromScale = 1,
  toScale = 1,
}: {
  frame: number;
  fps: number;
  delay?: number;
  durationInSeconds?: number;
  fromX?: number;
  toX?: number;
  fromY?: number;
  toY?: number;
  fromScale?: number;
  toScale?: number;
}): { transform: string } => {
  const duration = Math.max(20, sec(durationInSeconds, fps));
  const local = frame - delay;

  const common = {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp" as const,
    extrapolateRight: "clamp" as const,
  };

  const x = interpolate(local, [0, duration], [fromX, toX], common);
  const y = interpolate(local, [0, duration], [fromY, toY], common);
  const scale = interpolate(local, [0, duration], [fromScale, toScale], common);

  return { transform: `translate(${x}px, ${y}px) scale(${scale})` };
};

/**
 * `exit`: fast fade and small lift. Roughly 40 percent shorter than the
 * matching entrance so scene changes feel decisive.
 */
export const exit = ({
  frame,
  fps,
  startFrame,
  distance = 20,
}: {
  frame: number;
  fps: number;
  /** Frame at which the exit begins. */
  startFrame: number;
  distance?: number;
}): MotionStyle => {
  const duration = sec(0.35, fps);
  const local = frame - startFrame;

  const common = {
    easing: EASE_IN,
    extrapolateLeft: "clamp" as const,
    extrapolateRight: "clamp" as const,
  };

  return {
    opacity: interpolate(local, [0, duration], [1, 0], common),
    transform: `translateY(${interpolate(
      local,
      [0, duration],
      [0, -distance],
      common
    )}px)`,
  };
};

/**
 * Scene-level wrapper. Combines a fade in at the start and a fade out
 * at the end so adjacent scenes cross-dissolve cleanly.
 */
export const sceneFade = ({
  frame,
  fps,
  durationInFrames,
}: {
  frame: number;
  fps: number;
  durationInFrames: number;
}): number => {
  const fadeIn = sec(0.3, fps);
  const fadeOut = sec(0.35, fps);

  return interpolate(
    frame,
    [0, fadeIn, durationInFrames - fadeOut, durationInFrames],
    [0, 1, 1, 0],
    {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
};

/**
 * Continuous, non-looping drift for ambient background blobs. Driven by
 * the frame so it is deterministic across renders.
 */
export const drift = ({
  frame,
  fps,
  amplitude = 40,
  periodInSeconds = 12,
  phase = 0,
}: {
  frame: number;
  fps: number;
  amplitude?: number;
  periodInSeconds?: number;
  phase?: number;
}): { x: number; y: number } => {
  const t = (frame / (periodInSeconds * fps)) * Math.PI * 2 + phase;
  return {
    x: Math.sin(t) * amplitude,
    y: Math.cos(t * 0.7) * amplitude * 0.6,
  };
};

export const motion = {
  EASE_OUT,
  EASE_IN_OUT,
  EASE_IN,
  SPRING_ENTER,
  SPRING_POP,
  SPRING_CHIP,
  sec,
  stagger,
  enter,
  pop,
  glide,
  exit,
  sceneFade,
  drift,
} as const;
