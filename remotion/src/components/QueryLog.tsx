import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONTS, INSET, SAFE} from '../lib/theme';

type Props = {
  /** Query count at the start and end of the sequence. */
  from: number;
  to: number;
  /** Seconds the counter takes. */
  over: number;
  start?: number;
  top?: number;
  /** Highlight the panel as fixed (green) instead of broken (red). */
  good?: boolean;
};

/** Laravel Debugbar-style query panel: the counter races and the log scrolls with it. */
export const QueryLog: React.FC<Props> = ({from, to, over, start = 0.3, top = 480, good = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const count = Math.round(
    interpolate(t, [start, start + over], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 3}),
  );
  const accent = good ? COLORS.green : COLORS.danger;

  // Rows shown: the latest few queries, newest at the bottom.
  const rows = good
    ? ['select * from `orders`', 'select * from `customers` where `id` in (1, 2, 3, … 500)']
    : Array.from({length: 7}, (_, i) => count - 6 + i)
        .filter((n) => n >= 1)
        .map((n) => (n === 1 ? 'select * from `orders`' : `select * from \`customers\` where \`id\` = ${n - 1}`));

  return (
    <div style={{position: 'absolute', left: SAFE.left - 40, right: INSET.right - 40, top}}>
      <div style={{background: '#11161f', borderRadius: 22, border: `3px solid ${accent}`, overflow: 'hidden', boxShadow: `0 0 60px ${accent}44`}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 26px', background: '#1b2230'}}>
          <div style={{fontFamily: FONTS.mono, fontSize: 30, color: COLORS.ink}}>🐞 Queries</div>
          <div style={{fontFamily: FONTS.mono, fontWeight: 700, fontSize: 64, color: accent}}>{count}</div>
        </div>
        <div style={{padding: '14px 26px', minHeight: good ? 0 : 330}}>
          {rows.map((r, i) => (
            <div
              key={r + i}
              style={{
                fontFamily: FONTS.mono,
                fontSize: 24,
                lineHeight: 1.75,
                color: i === rows.length - 1 ? COLORS.ink : COLORS.muted,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {r}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
