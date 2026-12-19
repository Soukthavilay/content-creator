import {COLORS, FONTS, INSET, SAFE} from '../lib/theme';
import {useGsap} from '../lib/useGsap';

/** Who is speaking. Client always on the left, Dev on the right, so viewers read the switch instantly. */
export const RoleTag: React.FC<{role: 'client' | 'dev'}> = ({role}) => {
  const isClient = role === 'client';
  const color = isClient ? COLORS.client : COLORS.dev;
  const ref = useGsap((tl) => {
    tl.fromTo('.tag', {x: isClient ? -300 : 300, opacity: 0}, {x: 0, opacity: 1, duration: 0.35, ease: 'power4.out'}, 0);
  });
  return (
    <div ref={ref} style={{position: 'absolute', top: SAFE.top + 100, left: SAFE.left, right: INSET.right, display: 'flex', justifyContent: isClient ? 'flex-start' : 'flex-end'}}>
      <div
        className="tag"
        style={{
          fontFamily: FONTS.lao,
          fontWeight: 900,
          fontSize: 42,
          color: COLORS.bg,
          background: color,
          padding: '10px 34px',
          borderRadius: 999,
        }}
      >
        {isClient ? '👔 ລູກຄ້າ' : '🧑‍💻 Dev'}
      </div>
    </div>
  );
};
