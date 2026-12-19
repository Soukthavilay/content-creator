import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONTS, INSET, SAFE} from '../lib/theme';

export type ClockKey = {frame: number; minutes: number};

const fmt = (m: number) => {
  const h = Math.floor(m / 60) % 24;
  const mm = Math.floor(m % 60);
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
};

/**
 * On-screen clock that shows how fast "a small change" eats the day.
 * Keys hold a time; between two keys with `ramp` the clock runs fast-forward.
 */
export const Clock: React.FC<{keys: (ClockKey & {ramp?: boolean})[]}> = ({keys}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  let idx = 0;
  keys.forEach((k, i) => {
    if (frame >= k.frame) idx = i;
  });
  const cur = keys[idx];
  const next = keys[idx + 1];
  const minutes =
    next?.ramp
      ? interpolate(frame, [cur.frame, next.frame], [cur.minutes, next.minutes], {extrapolateRight: 'clamp'})
      : cur.minutes;
  const ramping = Boolean(next?.ramp) && frame < next.frame;

  // Little bump every time the time jumps.
  const bump = spring({frame: frame - cur.frame, fps, config: {damping: 9, stiffness: 180}});
  const scale = ramping ? 1.08 : interpolate(bump, [0, 1], [1.35, 1]);
  const late = minutes > 9 * 60 + 30;

  return (
    <div style={{position: 'absolute', top: SAFE.top + 4, left: SAFE.left, right: INSET.right, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          transform: `scale(${scale})`,
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 56,
          color: late ? COLORS.danger : COLORS.ink,
          background: COLORS.bgSoft,
          border: `4px solid ${late ? COLORS.danger : '#2a3550'}`,
          borderRadius: 24,
          padding: '6px 30px',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <span style={{fontSize: 48}}>{ramping ? '⏩' : '🕘'}</span>
        {fmt(minutes)}
      </div>
    </div>
  );
};
