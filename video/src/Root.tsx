import React from "react";
import { Composition, Folder } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { LaunchFilm } from "./LaunchFilm";
import {
  LaunchFilmSchema,
  defaultFilmProps,
  getDurationInFrames,
} from "./types";
import type { Aspect, Cut, LaunchFilmProps } from "./types";

const FPS = 30;

export const SIZES: Record<Aspect, { width: number; height: number }> = {
  landscape: { width: 1920, height: 1080 },
  vertical: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
};

const CUTS: Cut[] = ["master", "hero", "bumper"];
const ASPECTS: Aspect[] = ["landscape", "vertical", "square"];

const CUT_LABEL: Record<Cut, string> = {
  master: "Master film (48s)",
  hero: "Hero cut (15s)",
  bumper: "Bumper (6s)",
};

/**
 * Keeps the composition metadata in lockstep with the props.
 *
 * Without this, a composition registered as the 48s master still runs for
 * 48s after someone switches `cut` to "hero" in the Studio sidebar, which
 * leaves a long black tail. The same applies to `aspect`: the canvas now
 * follows the prop instead of the prop silently disagreeing with the canvas.
 */
const calculateMetadata: CalculateMetadataFunction<LaunchFilmProps> = ({
  props,
}) => {
  const size = SIZES[props.aspect];
  return {
    durationInFrames: getDurationInFrames(props.cut, FPS),
    fps: FPS,
    width: size.width,
    height: size.height,
    props,
  };
};

/**
 * Composition registry.
 *
 * 3 cuts x 3 aspect ratios = 9 compositions, grouped by cut in the Studio
 * sidebar. Language is a prop, so Hinglish vs English is a --props flag:
 *
 *   npx remotion render samyoj-master-landscape out/en.mp4 \
 *     --props='{"language":"english","enableMusic":true,"enableSoundEffects":true}'
 *
 *   master   48s  Website hero, YouTube, LinkedIn
 *   hero     15s  Paid social, in-feed
 *   bumper    6s  YouTube bumper
 *
 * Audio defaults to OFF here so Studio opens on a fresh clone even before
 * `npm run audio:generate` has created public/audio/*.wav. Remotion throws
 * if <Audio> points at a missing file. Turn the toggles on in the props
 * panel once the files exist. scripts/render-all.mjs and CI enable them.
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
                calculateMetadata={calculateMetadata}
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

/** Exported for the README and render scripts that need a readable name. */
export const describeCut = (cut: Cut): string => CUT_LABEL[cut];
