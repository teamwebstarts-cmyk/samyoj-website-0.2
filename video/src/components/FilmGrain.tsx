import React from "react";
import { AbsoluteFill } from "remotion";

/**
 * Very light texture over the final composite.
 *
 * Flat dark gradients can show visible colour banding after H.264
 * compression. A tiny amount of deterministic monochrome grain disguises
 * those steps and gives the launch film a less sterile finish.
 *
 * The texture is inline and static, so it has no network dependency and
 * renders identically in Studio, CI and local MP4 exports.
 */
export const FilmGrain: React.FC = () => {
  const texture =
    "data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='3' seed='8' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.72'/%3E%3C/svg%3E";

  return (
    <AbsoluteFill
      style={{
        zIndex: 50,
        pointerEvents: "none",
        opacity: 0.027,
        backgroundImage: `url("${texture}")`,
        backgroundRepeat: "repeat",
        backgroundSize: "180px 180px",
        mixBlendMode: "soft-light",
      }}
    />
  );
};
