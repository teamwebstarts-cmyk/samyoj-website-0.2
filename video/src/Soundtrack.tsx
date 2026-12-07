import React from "react";
import { Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import {
  AUDIO_FILES,
  MUSIC_GAIN,
  MUSIC_START_SECONDS,
  SFX_CUES,
  VO_FADE_OUT_SECONDS,
  VO_OFFSET_SECONDS,
} from "./audio/cues";
import { getScenesForCut } from "./types";
import type { Cut, Language, SceneId } from "./types";

type Props = {
  cut: Cut;
  language: Language;
  enableMusic: boolean;
  enableSoundEffects: boolean;
  enableVoiceover: boolean;
};

type SceneTiming = {
  start: number;
  duration: number;
};

/**
 * Frame-accurate audio layer.
 *
 * Narration is one file per scene, placed at the real start of that scene
 * in the selected cut. Each cut has its own recordings (see
 * audio/cues.ts -> voiceoverPath), because a line written for a 7 second
 * master scene does not fit the 3 second version in the hero cut.
 *
 * Every narration clip ends with a short fade, so a recording that runs a
 * few frames long dips out instead of being chopped mid-word.
 *
 * Missing-file policy: all tracks are opt-in. Studio defaults them off, CI
 * generates music/SFX before enabling them, and voice-over stays off
 * until the real recordings exist under public/audio/vo/.
 */
export const Soundtrack: React.FC<Props> = ({
  cut,
  language,
  enableMusic,
  enableSoundEffects,
  enableVoiceover,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const scenes = getScenesForCut(cut);

  const timings = new Map<SceneId, SceneTiming>();
  let offset = 0;
  for (const scene of scenes) {
    const duration = Math.round(scene.durationInSeconds * fps);
    timings.set(scene.id, { start: offset, duration });
    offset += duration;
  }

  const gain = enableVoiceover ? MUSIC_GAIN.underVoice : MUSIC_GAIN.alone;
  const musicStartFrom = Math.round(MUSIC_START_SECONDS[cut] * fps);
  const voFade = Math.max(2, Math.round(VO_FADE_OUT_SECONDS * fps));

  return (
    <>
      {enableMusic ? (
        <Audio
          src={staticFile(AUDIO_FILES.music)}
          startFrom={musicStartFrom}
          volume={(frame) => {
            // Relative to the cut, not the source file.
            const fadeIn = Math.min(1, frame / Math.max(1, fps));
            const remaining = durationInFrames - frame;
            const fadeOut = Math.min(
              1,
              Math.max(0, remaining / Math.max(1, fps))
            );
            return gain * fadeIn * fadeOut;
          }}
        />
      ) : null}

      {enableVoiceover
        ? scenes.map((scene) => {
            const timing = timings.get(scene.id);
            if (!timing) return null;

            const preRoll = Math.round(VO_OFFSET_SECONDS[scene.id] * fps);
            // Leave room for the narrator without spilling into the next
            // line. The file itself may be shorter; Remotion then ends it.
            const maxLength = Math.max(1, timing.duration - preRoll);

            return (
              <Sequence
                key={`vo-${cut}-${language}-${scene.id}`}
                from={timing.start + preRoll}
                durationInFrames={maxLength}
                layout="none"
              >
                <Audio
                  src={staticFile(AUDIO_FILES.voiceover(language, scene.id, cut))}
                  // Frame is relative to this Sequence.
                  volume={(frame) =>
                    interpolate(
                      frame,
                      [Math.max(0, maxLength - voFade), maxLength],
                      [1, 0],
                      {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      }
                    )
                  }
                />
              </Sequence>
            );
          })
        : null}

      {enableSoundEffects
        ? SFX_CUES.map((cue, index) => {
            const timing = timings.get(cue.scene);
            if (!timing) return null;

            const relative = Math.round(cue.timeInSeconds * fps);
            // A cue designed for the 7s master scene must not spill into a
            // 3s social cut. Drop it when its visible event is absent.
            if (relative < 0 || relative >= timing.duration) return null;

            const from = timing.start + relative;
            const available = durationInFrames - from;
            if (available <= 0) return null;

            const maxSfxLength = Math.min(available, Math.round(1.5 * fps));

            return (
              <Sequence
                key={`${cue.scene}-${cue.name}-${index}`}
                from={from}
                durationInFrames={maxSfxLength}
                layout="none"
              >
                <Audio
                  src={staticFile(AUDIO_FILES.sfx[cue.name])}
                  volume={cue.volume}
                />
              </Sequence>
            );
          })
        : null}
    </>
  );
};
