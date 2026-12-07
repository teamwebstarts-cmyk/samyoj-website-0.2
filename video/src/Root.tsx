import React from "react";
import { Composition, Folder } from "remotion";
import { LaunchFilm } from "./LaunchFilm";
import {
  LaunchFilmSchema,
  defaultFilmProps,
  getDurationInFrames,
} from "./types";
import type { Aspect, Cut } from "./types";

const FPS = 30;

const SIZES: Record<Aspect, { width: number; height: number }> = {
  landscape: { width: 1920, height: 1080 },
  vertical: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
};

const CUTS: Cut[] = ["master", "hero", "bumper"];
const ASPECTS: Aspect[] = ["landscape", "vertical", "square"];

/**
 * Composition registry.
 *
 * 3 cuts x 3 aspect ratios = 9 compositions. Language is a prop rather than
 * a separate composition, so a Hinglish or English render is a --props flag.
 *
 *   master   48s  Website hero, YouTube, LinkedIn
 *   hero     15s  Paid social, in-feed
 *   bumper    6s  YouTube bumper
 *
 * Thumbnails: render a still from a video composition, e.g.
 *   npx remotion still samyoj-master-landscape out/thumb.png --frame=150
 * Frame 150 of the master is the logo reveal.
 *
 * Audio props default to OFF so Studio opens on a fresh clone. Run
 * `npm run audio:generate`, then switch "enableMusic" and
 * "enableSoundEffects" on in the Studio props panel. CLI renders through
 * scripts/render-all.mjs turn them on automatically.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {CUTS.map((cut) => (
        <Folder key={cut} name={`samyoj-${cut}`}>
          {ASPECTS.map((aspect) => {
            const size = SIZES[aspect];
            return (
              <Composition
                key={`${cut}-${aspect}`}
                id={`samyoj-${cut}-${aspect}`}
                component={LaunchFilm}
                schema={LaunchFilmSchema}
                durationInFrames={getDurationInFrames(cut, FPS)}
                fps={FPS}
                width={size.width}
                height={size.height}
                defaultProps={{
                  ...defaultFilmProps,
                  cut,
                  aspect,
                  enableMusic: false,
                  enableSoundEffects: false,
                  enableVoiceover: false,
                }}
              />
            );
          })}
        </Folder>
      ))}
    </>
  );
};
