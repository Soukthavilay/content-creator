import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONTS, INSET, SAFE} from '../lib/theme';

type Props = {
  file: string;
  code: string;
  /** Seconds before typing starts. */
  start?: number;
  /** Characters per second. */
  cps?: number;
};

/** Dark editor that "types" code. Font is 34px so it stays readable on a phone (script rule: 28px+). */
export const CodeEditor: React.FC<Props> = ({file, code, start = 0.2, cps = 22}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const shown = Math.max(0, Math.floor((frame / fps - start) * cps));
  const text = code.slice(0, shown);
  const caretOn = Math.floor(frame / (fps / 2)) % 2 === 0 || shown < code.length;

  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE.left,
        right: INSET.right,
        top: 500,
        background: COLORS.code,
        borderRadius: 28,
        border: '3px solid #24304a',
        boxShadow: '0 30px 80px rgba(0,0,0,.5)',
        overflow: 'hidden',
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '20px 28px', background: '#161d2e'}}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
          <div key={c} style={{width: 22, height: 22, borderRadius: 11, background: c}} />
        ))}
        <div style={{marginLeft: 18, fontFamily: FONTS.mono, fontSize: 30, color: COLORS.muted}}>{file}</div>
      </div>
      <pre
        style={{
          margin: 0,
          padding: '34px 36px',
          minHeight: 230,
          fontFamily: FONTS.mono,
          fontWeight: 500,
          fontSize: 38,
          lineHeight: 1.55,
          color: '#d6e2ff',
          whiteSpace: 'pre-wrap',
        }}
      >
        {highlight(text)}
        <span style={{opacity: caretOn ? 1 : 0, color: COLORS.dev}}>▍</span>
      </pre>
    </div>
  );
};

// Tiny CSS highlighter: selectors blue, properties pink, values green.
const highlight = (src: string) =>
  src.split(/(\.[\w-]+|[\w-]+(?=:)|#[0-9a-fA-F]{3,6})/g).map((part, i) => {
    let color: string | undefined;
    if (/^\.[\w-]+$/.test(part)) color = COLORS.dev;
    else if (/^#[0-9a-fA-F]{3,6}$/.test(part)) color = COLORS.green;
    else if (/^[\w-]+$/.test(part)) color = '#ff8fb1';
    return (
      <span key={i} style={{color}}>
        {part}
      </span>
    );
  });
