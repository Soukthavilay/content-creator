import {COLORS, FONTS, INSET, SAFE} from '../lib/theme';
import {useGsap} from '../lib/useGsap';

type Props = {
  text: string;
  /** Speaker colour on the underline. */
  color?: string;
  /** Seconds into the sequence when the line starts popping in. */
  delay?: number;
  /** Vertical centre of the subtitle block, px from top. Centre screen by default (bottom is covered by app UI). */
  y?: number;
};

/** Big Lao subtitle in the lower safe band (centred in it, not on screen),, phrase by phrase (Lao has no spaces between words, so we split on the spaces between phrases). */
export const Subtitle: React.FC<Props> = ({text, color = COLORS.ink, delay = 0.1, y = 1090}) => {
  const chunks = text.split(' ');
  const ref = useGsap((tl) => {
    tl.fromTo(
      '.chunk',
      {opacity: 0, y: 40, scale: 0.9},
      {opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'back.out(2.2)', stagger: 0.09},
      delay,
    );
    tl.fromTo('.bar', {scaleX: 0}, {scaleX: 1, duration: 0.4, ease: 'power3.out'}, delay + 0.1);
  });

  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        left: SAFE.left,
        right: INSET.lowerRight,
        top: y,
        transform: 'translateY(-50%)',
        textAlign: 'center',
        fontFamily: FONTS.lao,
        fontWeight: 900,
        fontSize: 60,
        lineHeight: 1.45,
        color: COLORS.ink,
        textShadow: '0 6px 24px rgba(0,0,0,.6)',
      }}
    >
      {chunks.map((c, i) => (
        <span key={i} className="chunk" style={{display: 'inline-block', marginRight: 18}}>
          {c}
        </span>
      ))}
      <div
        className="bar"
        style={{height: 10, width: 220, margin: '18px auto 0', borderRadius: 6, background: color, transformOrigin: 'center'}}
      />
    </div>
  );
};
