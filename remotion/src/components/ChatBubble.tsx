import {COLORS, FONTS, INSET, SAFE} from '../lib/theme';
import {useGsap} from '../lib/useGsap';

type Props = {
  lines: string[];
  /** Seconds between bubbles. */
  gap?: number;
  side?: 'left' | 'right';
};

/** Messenger-style bubbles from the client's phone. Each one pops in with a "typing..." beat first. */
export const ChatBubbles: React.FC<Props> = ({lines, gap = 1.2, side = 'left'}) => {
  const ref = useGsap((tl) => {
    lines.forEach((_, i) => {
      const t = 0.15 + i * gap;
      tl.fromTo(`.typing-${i}`, {opacity: 0, scale: 0.6}, {opacity: 1, scale: 1, duration: 0.15}, t);
      tl.to(`.typing-${i}`, {opacity: 0, duration: 0.1}, t + 0.45);
      tl.fromTo(
        `.bubble-${i}`,
        {opacity: 0, scale: 0.4, y: 60, transformOrigin: side === 'left' ? '0% 100%' : '100% 100%'},
        {opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'back.out(2)'},
        t + 0.5,
      );
    });
  });

  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        left: SAFE.left,
        right: INSET.lowerRight,
        top: 500,
        display: 'flex',
        flexDirection: 'column',
        gap: 26,
        alignItems: side === 'left' ? 'flex-start' : 'flex-end',
      }}
    >
      {lines.map((l, i) => (
        <div key={i} style={{position: 'relative'}}>
          <div
            className={`typing-${i}`}
            style={{position: 'absolute', top: 0, left: 0, fontSize: 60, color: COLORS.muted, letterSpacing: 8, opacity: 0}}
          >
            •••
          </div>
          <div
            className={`bubble-${i}`}
            style={{
              opacity: 0,
              maxWidth: SAFE.lowerRight - SAFE.left,
              fontFamily: FONTS.lao,
              fontWeight: 700,
              fontSize: 44,
              lineHeight: 1.5,
              color: COLORS.bg,
              background: COLORS.client,
              padding: '22px 34px',
              borderRadius: 40,
              borderBottomLeftRadius: side === 'left' ? 8 : 40,
              boxShadow: '0 20px 50px rgba(0,0,0,.35)',
            }}
          >
            {l}
          </div>
        </div>
      ))}
    </div>
  );
};
