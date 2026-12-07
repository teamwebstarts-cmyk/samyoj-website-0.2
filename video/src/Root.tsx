import React from "react";
import { Composition, Folder, Still } from "remotion";
import { LaunchFilm } from "./LaunchFilm";
import {
  LaunchFilmSchema,
  defaultFilmProps,
  getDurationInFrames,
} from "./types";
import type { Aspect, Cut, Language } from "./types";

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
 * 3 cuts x 3 aspect ratios = 9 video compositions, plus 3 thumbnail stills.
 * Language is a prop rather than a separate composition, so a Hinglish or
 * English render is a --props flag, not a duplicated composition.
 *
 *   master   48s  Website hero, YouTube, LinkedIn
 *   hero     15s  Paid social, in-feed
 *   bumper    6s  YouTube bumper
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
                }}
              />
            );
          })}
        </Folder>
      ))}

      {/*
        Thumbnails. Frame 150 of the master lands on the brand reveal,
        which is the strongest single frame for an in-feed ad thumbnail
        or an OG image.
      */}
      <Folder name="samyoj-stills">
        {ASPECTS.map((aspect) => {
          const size = SIZES[aspect];
          return (
            <Still
              key={`still-${aspect}`}
              id={`samyoj-thumbnail-${aspect}`}
              component={LaunchFilm}
              schema={LaunchFilmSchema}
              width={size.width}
              height={size.height}
              defaultProps={{
                ...defaultFilmProps,
                cut: "master" as Cut,
                aspect,
                language: "hinglish" as Language,
                enableMusic: false,
                enableSoundEffects: false,
              }}
            />
          );
        })}
      </Folder>
    </>
  );
};
