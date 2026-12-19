import {Audio, getStaticFiles, interpolate, Sequence, staticFile, useVideoConfig} from 'remotion';

export type SfxName =
  | 'ring'
  | 'pop'
  | 'whoosh'
  | 'key'
  | 'typing'
  | 'typingFast'
  | 'tick'
  | 'scratch'
  | 'bloop'
  | 'click'
  | 'ding'
  | 'thud';

export type Cue = {at: number; sfx: SfxName; volume?: number};

/** True once `node scripts/gen-audio.mjs` has written the file into public/. */
const has = (file: string) => getStaticFiles().some((f) => f.name === file);

/** Places one-shot sound effects at given seconds. Sounds come from scripts/gen-audio.mjs. */
export const SfxTrack: React.FC<{cues: Cue[]}> = ({cues}) => {
  const {fps} = useVideoConfig();
  return (
    <>
      {cues.map((c, i) => {
        const file = `audio/sfx/${c.sfx}.wav`;
        if (!has(file)) return null;
        return (
          <Sequence key={i} from={Math.round(c.at * fps)} layout="none" name={`sfx:${c.sfx}`}>
            <Audio src={staticFile(file)} volume={c.volume ?? 0.8} />
          </Sequence>
        );
      })}
    </>
  );
};

export type VoiceSpec = {
  voice: string;
  lines: {id: string; at: number; dur?: number; role: string; text: string; caption?: string}[];
};

/** Voice-over lines from scripts/gen-voice.py, each placed at its `at` second. */
export const VoiceTrack: React.FC<{ep: string; spec: VoiceSpec; volume?: number}> = ({ep, spec, volume = 1}) => {
  const {fps} = useVideoConfig();
  return (
    <>
      {spec.lines.map((l) => {
        const file = `audio/vo/${ep}/${l.id}.mp3`;
        if (!has(file)) return null;
        return (
          <Sequence key={l.id} from={Math.round(l.at * fps)} layout="none" name={`vo:${l.id}`}>
            <Audio src={staticFile(file)} volume={volume} />
          </Sequence>
        );
      })}
    </>
  );
};

/**
 * Background music. Pass `duck` (seconds) to drop it under the voice:
 * it eases down over 0.15 s before each range and back up after.
 */
export const Music: React.FC<{file: string; volume?: number; duck?: [number, number][]; duckTo?: number}> = ({
  file,
  volume = 0.3,
  duck = [],
  duckTo = 0.35,
}) => {
  const {fps} = useVideoConfig();
  if (!has(file)) return null;
  return (
    <Audio
      src={staticFile(file)}
      volume={(f) => {
        const t = f / fps;
        let k = 1;
        for (const [a, b] of duck) {
          k = Math.min(k, interpolate(t, [a - 0.15, a, b, b + 0.25], [1, duckTo, duckTo, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
        }
        return volume * k;
      }}
    />
  );
};
