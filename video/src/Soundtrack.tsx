import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import {
  AUDIO_FILES,
  MUSIC_GAIN,
  MUSIC_START_SECONDS,
  SFX_CUES,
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
 * Narration is one file per scene instead of one file per complete film.
 * That makes the same narration usable in master, hero and bumper cuts:
 * every line is placed at the real start of the scene in the selected cut.
 *
 * Missing-file policy: all tracks are opt-in. Studio defaults them off, CI
 * generates music/SFX before enabling them, and voice-over remains off
 * until the real recordings are added under public/audio/vo/.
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

            const preRoll = Math.round(
              VO_OFFSET_SECONDS[scene.id] * fps
            );
            // Leave room for the narrator without spilling into the next
            // line. The file itself may be shorter; Remotion then ends it.
            const maxLength = Math.max(1, timing.duration - preRoll);

            return (
              <Sequence
                key={`vo-${language}-${scene.id}`}
                from={timing.start + preRoll}
                durationInFrames={maxLength}
                layout="none"
              >
                <Audio
                  src={staticFile(
                    AUDIO_FILES.voiceover(language, scene.id)
                  )}
                  volume={1}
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

            const maxSfxLength = Math.min(
              available,
              Math.round(1.5 * fps)
            );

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
