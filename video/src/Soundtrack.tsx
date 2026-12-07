import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { AUDIO_FILES, SFX_CUES } from "./audio/cues";
import { getScenesForCut } from "./types";
import type { Cut, Language } from "./types";

type Props = {
  cut: Cut;
  language: Language;
  enableMusic: boolean;
  enableSoundEffects: boolean;
  enableVoiceover: boolean;
};

/**
 * Audio layer.
 *
 * All three tracks are optional and off by default where the file may not
 * exist yet. Remotion throws if <Audio> points at a missing file, so the
 * film ships silent-safe: run `npm run audio:generate` to create the music
 * bed and SFX, and drop a voice-over WAV into public/audio/ to enable VO.
 *
 * Mix priority is narration first, music second, effects third. The music
 * gain below is deliberately low so a voice-over sits on top without any
 * additional ducking automation.
 */
export const Soundtrack: React.FC<Props> = ({
  cut,
  language,
  enableMusic,
  enableSoundEffects,
  enableVoiceover,
}) => {
  const { fps } = useVideoConfig();
  const scenes = getScenesForCut(cut);

  // Map each scene id to its absolute start frame in this cut.
  const sceneStarts = new Map<string, number>();
  let offset = 0;
  for (const scene of scenes) {
    sceneStarts.set(scene.id, offset);
    offset += Math.round(scene.durationInSeconds * fps);
  }

  return (
    <>
      {enableMusic ? (
        <Audio
          src={staticFile(AUDIO_FILES.music)}
          volume={(f) => {
            // Soft 1s fade in, and a fade out across the final second.
            const fadeIn = Math.min(1, f / fps);
            const remaining = offset - f;
            const fadeOut = Math.min(1, Math.max(0, remaining / fps));
            return 0.26 * fadeIn * fadeOut;
          }}
        />
      ) : null}

      {enableVoiceover ? (
        <Audio src={staticFile(AUDIO_FILES.voiceover[language])} volume={1} />
      ) : null}

      {enableSoundEffects
        ? SFX_CUES.map((cue, index) => {
            const sceneStart = sceneStarts.get(cue.scene);
            if (sceneStart === undefined) return null;

            const from = sceneStart + Math.round(cue.timeInSeconds * fps);
            if (from < 0 || from >= offset) return null;

            return (
              <Sequence
                key={`${cue.scene}-${cue.name}-${index}`}
                from={from}
                durationInFrames={Math.round(1.5 * fps)}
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
