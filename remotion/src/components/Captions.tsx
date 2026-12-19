import {Sequence, useVideoConfig} from 'remotion';
import {COLORS} from '../lib/theme';
import type {VoiceSpec} from './Sfx';
import {Subtitle} from './Subtitle';

// edge-tts pads each clip with ~0.22 s of silence before and ~0.75 s after the speech.
const LEAD = 0.22;
const TAIL = 0.75;

/**
 * Burned-in subtitles that follow the voice-over: each line's `caption` is split into phrases
 * at , . : and every phrase gets screen time in proportion to its length.
 * Captions show the written form (English terms in Latin script), the voice reads `text`.
 */
export const Captions: React.FC<{spec: VoiceSpec; y?: number; color?: string}> = ({spec, y = 1110, color = COLORS.dev}) => {
  const {fps} = useVideoConfig();
  const out: React.ReactNode[] = [];
  for (const line of spec.lines) {
    if (!line.caption) continue;
    const phrases = line.caption.split(/(?<=[,.:])\s+/).filter(Boolean);
    const start = line.at + LEAD;
    const speech = Math.max(0.6, (line.dur ?? 2) - LEAD - TAIL);
    const total = phrases.reduce((n, p) => n + p.length, 0);
    let t = start;
    phrases.forEach((p, i) => {
      const len = (p.length / total) * speech;
      // last phrase of a line lingers a little longer, but never past the next line
      const hold = i === phrases.length - 1 ? 0.5 : 0;
      out.push(
        <Sequence key={`${line.id}-${i}`} from={Math.round(t * fps)} durationInFrames={Math.max(1, Math.round((len + hold) * fps))} layout="none">
          <Subtitle text={p.replace(/[,]$/, '')} color={color} delay={0} y={y} />
        </Sequence>,
      );
      t += len;
    });
  }
  return <>{out}</>;
};
