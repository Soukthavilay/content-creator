import {COLORS, FONTS, INSET, SAFE} from '../lib/theme';
import {useGsap} from '../lib/useGsap';

export type CodeLine = {
  code: string;
  /** 'hot' glows red (the bug), 'del' gets struck out, 'add' slides in green. */
  mark?: 'hot' | 'del' | 'add';
};

type Props = {
  file: string;
  lines: CodeLine[];
  top?: number;
  fontSize?: number;
  /** Seconds into the sequence for the mark animations. */
  markAt?: number;
};

/** Static code window with PHP/Blade colouring. Marks animate in with GSAP at `markAt`. */
export const CodePanel: React.FC<Props> = ({file, lines, top = 500, fontSize = 32, markAt = 0.8}) => {
  const ref = useGsap((tl) => {
    tl.fromTo('.panel', {y: 80, opacity: 0}, {y: 0, opacity: 1, duration: 0.4, ease: 'power3.out'}, 0);
    tl.fromTo('.line', {opacity: 0, x: -20}, {opacity: 1, x: 0, duration: 0.2, stagger: 0.05}, 0.15);
    tl.fromTo('.hot', {backgroundColor: 'rgba(255,92,122,0)'}, {backgroundColor: 'rgba(255,92,122,0.28)', duration: 0.25, yoyo: true, repeat: 3}, markAt);
    tl.to('.hot', {backgroundColor: 'rgba(255,92,122,0.28)', duration: 0.1}, markAt + 1.1);
    tl.fromTo('.strike', {scaleX: 0}, {scaleX: 1, duration: 0.35, ease: 'power2.inOut'}, markAt);
    tl.to('.del', {opacity: 0.45, duration: 0.2}, markAt + 0.3);
    tl.fromTo('.add', {opacity: 0, x: 60, backgroundColor: 'rgba(34,197,94,0)'}, {opacity: 1, x: 0, backgroundColor: 'rgba(34,197,94,0.22)', duration: 0.4, ease: 'back.out(1.6)'}, markAt + 0.5);
  });

  return (
    <div ref={ref} style={{position: 'absolute', left: SAFE.left - 40, right: INSET.right - 40, top}}>
      <div
        className="panel"
        style={{background: COLORS.code, borderRadius: 26, border: '3px solid #24304a', boxShadow: '0 30px 80px rgba(0,0,0,.5)', overflow: 'hidden'}}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '16px 24px', background: '#161d2e'}}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
            <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />
          ))}
          <div style={{marginLeft: 14, fontFamily: FONTS.mono, fontSize: 26, color: COLORS.muted}}>{file}</div>
        </div>
        <div style={{padding: '22px 0'}}>
          {lines.map((l, i) => (
            <div
              key={i}
              className={`line ${l.mark ?? ''}`}
              style={{
                position: 'relative',
                padding: '2px 28px',
                fontFamily: FONTS.mono,
                fontWeight: 500,
                fontSize,
                lineHeight: 1.5,
                whiteSpace: 'pre',
                fontVariantLigatures: 'none',
                color: '#d6e2ff',
              }}
            >
              {l.mark === 'add' ? <span style={{color: COLORS.green}}>+ </span> : null}
              {colour(l.code)}
              {l.mark === 'del' ? (
                <div className="strike" style={{position: 'absolute', left: 24, right: 24, top: '52%', height: 5, background: COLORS.danger, transformOrigin: 'left'}} />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const RULES: [RegExp, string][] = [
  [/^\/\/.*$/, COLORS.muted],
  [/^'[^']*'/, '#a5e075'],
  [/^\$[\w]+/, '#ff8fb1'],
  [/^@\w+/, '#c792ea'],
  [/^(public|function|return|use|class|extends|foreach|as|if)\b/, '#c792ea'],
  [/^[A-Z]\w*/, COLORS.client],
  [/^\w+(?=\()/, COLORS.dev],
  [/^(->|::|=>|\{\{|\}\})/, '#89ddff'],
];

/** Tiny tokenizer: good enough for the few lines we show on screen. */
const colour = (src: string) => {
  const out: React.ReactNode[] = [];
  let rest = src;
  let plain = '';
  let k = 0;
  const flush = () => {
    if (plain) out.push(<span key={k++}>{plain}</span>);
    plain = '';
  };
  while (rest.length) {
    const hit = RULES.map(([re, c]) => [rest.match(re), c] as const).find(([m]) => m);
    if (hit && hit[0]) {
      flush();
      out.push(
        <span key={k++} style={{color: hit[1]}}>
          {hit[0][0]}
        </span>,
      );
      rest = rest.slice(hit[0][0].length);
    } else {
      plain += rest[0];
      rest = rest.slice(1);
    }
  }
  flush();
  return out;
};
