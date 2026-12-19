import {Audio, getStaticFiles, Sequence, staticFile, useVideoConfig} from 'remotion';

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

export const Music: React.FC<{file: string; volume?: number}> = ({file, volume = 0.3}) =>
  has(file) ? <Audio src={staticFile(file)} volume={volume} /> : null;
