import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions} from '../../components/Captions';
import {CodePanel} from '../../components/CodePanel';
import {HookVideo} from '../../components/HookVideo';
import {LottieCheck} from '../../components/LottieCheck';
import {MarketTrips3D, tripsDone} from '../../components/MarketTrips3D';
import {QueryLog} from '../../components/QueryLog';
import {type Cue, Music, SfxTrack, type VoiceSpec, VoiceTrack} from '../../components/Sfx';
import {waitForFonts} from '../../lib/fonts';
import {COLORS, FONTS, INSET, SAFE} from '../../lib/theme';
import {useGsap} from '../../lib/useGsap';
import voiceJson from './voice.json';

/**
 * ຕອນ 1: "ໜ້ານີ້ໂຫຼດ 8 ວິນາທີ ເພາະ code ແຖວດຽວ" (Bug ມື້ນີ້: N+1 query in Laravel).
 * Script: https://claude.ai/artifact/3ydCug1mpJPty8hAQLPrCt
 * Timing follows the voice-over: each scene starts just before its line in voice.json.
 */

const s = (sec: number) => Math.round(sec * 30);
const VOICE = voiceJson as VoiceSpec;

export const BEATS = {
  hook: {from: s(0), dur: s(3.6)},
  code: {from: s(3.6), dur: s(5.4)},
  debugbar: {from: s(9), dur: s(8.5)},
  market: {from: s(17.5), dur: s(5)},
  fix: {from: s(22.5), dur: s(5.5)},
  result: {from: s(28), dur: s(8)},
  prevent: {from: s(36), dur: s(8)},
};
export const EP01_DURATION = s(44);

const DUCK = VOICE.lines.map((l) => [l.at + 0.15, l.at + (l.dur ?? 2) - 0.4] as [number, number]);

const SOUND: Cue[] = [
  ...[0.4, 0.8, 1.2, 1.6, 2.0, 2.4].map((at) => ({at, sfx: 'tick' as const, volume: 0.25})),
  {at: 2.75, sfx: 'thud', volume: 0.8},
  {at: 3.6, sfx: 'whoosh', volume: 0.4},
  {at: 5.6, sfx: 'pop', volume: 0.6},
  {at: 9.0, sfx: 'whoosh', volume: 0.4},
  {at: 10.5, sfx: 'typingFast', volume: 0.22},
  {at: 14.5, sfx: 'thud', volume: 0.7},
  {at: 17.5, sfx: 'whoosh', volume: 0.4},
  {at: 22.5, sfx: 'whoosh', volume: 0.4},
  {at: 23.5, sfx: 'scratch', volume: 0.45},
  {at: 24.0, sfx: 'pop', volume: 0.7},
  {at: 28.0, sfx: 'whoosh', volume: 0.4},
  {at: 29.5, sfx: 'ding', volume: 0.6},
  {at: 32.3, sfx: 'thud', volume: 0.7},
  {at: 36.0, sfx: 'whoosh', volume: 0.4},
  {at: 39.6, sfx: 'ding', volume: 0.6},
  {at: 41.6, sfx: 'thud', volume: 0.8},
];

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const shift = interpolate(frame, [0, EP01_DURATION], [0, 300]);
  return (
    <AbsoluteFill style={{background: `radial-gradient(1200px 900px at 50% 35%, #241a33 0%, ${COLORS.bg} 70%)`}}>
      <AbsoluteFill
        style={{
          backgroundImage: 'linear-gradient(#ffffff08 2px, transparent 2px), linear-gradient(90deg, #ffffff08 2px, transparent 2px)',
          backgroundSize: '90px 90px',
          backgroundPosition: `0 ${shift}px`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Series badge so viewers learn the format: "Bug ມື້ນີ້". */
const SeriesTag: React.FC = () => (
  <div style={{position: 'absolute', top: SAFE.top + 6, left: SAFE.left}}>
    <div style={{fontFamily: FONTS.lao, fontWeight: 900, fontSize: 40, color: COLORS.bg, background: COLORS.danger, padding: '8px 28px', borderRadius: 999}}>
      🐞 Bug ມື້ນີ້
    </div>
  </div>
);

/** Pill that pops in at `at` seconds. */
const Badge: React.FC<{text: string; at: number; top: number; color?: string; size?: number; align?: 'left' | 'center'}> = ({
  text,
  at,
  top,
  color = COLORS.client,
  size = 48,
  align = 'left',
}) => {
  const ref = useGsap((tl) => {
    tl.fromTo('.b', {scale: 0, rotation: -6, opacity: 0}, {scale: 1, rotation: -2, opacity: 1, duration: 0.35, ease: 'back.out(2.4)'}, at);
  });
  return (
    <div ref={ref} style={{position: 'absolute', top, left: SAFE.left, right: INSET.right, display: 'flex', justifyContent: align === 'left' ? 'flex-start' : 'center'}}>
      <div
        className="b"
        style={{opacity: 0, fontFamily: FONTS.lao, fontWeight: 900, fontSize: size, color, border: `6px solid ${color}`, borderRadius: 18, padding: '4px 26px', background: '#0b0f17cc'}}
      >
        {text}
      </div>
    </div>
  );
};

const MarketOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const n = tripsDone(frame / fps, 4.2, 500);
  return (
    <div style={{position: 'absolute', top: 420, left: SAFE.left, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 64, color: COLORS.ink}}>
      🛒 × {n}
      <div style={{fontFamily: FONTS.lao, fontWeight: 700, fontSize: 30, color: COLORS.muted, marginTop: 6}}>🏠 app ⟷ 🛢️ DB</div>
    </div>
  );
};

const BigStats: React.FC = () => {
  const ref = useGsap((tl) => {
    tl.fromTo('.stat', {opacity: 0, y: 40}, {opacity: 1, y: 0, duration: 0.35, stagger: 0.5, ease: 'power3.out'}, 1.2);
    tl.fromTo('.title', {scale: 2.5, opacity: 0}, {scale: 1, opacity: 1, duration: 0.3, ease: 'power4.in'}, 4.0);
  });
  const stat = (a: string, b: string) => (
    <div className="stat" style={{opacity: 0, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 52, color: COLORS.ink, marginBottom: 14}}>
      <span style={{color: COLORS.danger, textDecoration: 'line-through'}}>{a}</span> → <span style={{color: COLORS.green}}>{b}</span>
    </div>
  );
  return (
    <div ref={ref} style={{position: 'absolute', top: 660, left: SAFE.left, right: INSET.right}}>
      {stat('501 queries', '2')}
      {stat('8.2s', '0.4s')}
      <div className="title" style={{opacity: 0, display: 'inline-block', fontFamily: FONTS.mono, fontWeight: 700, fontSize: 58, color: COLORS.bg, background: COLORS.client, padding: '6px 26px', borderRadius: 14, marginTop: 10}}>
        N+1 query
      </div>
    </div>
  );
};

export const Ep01NPlusOne: React.FC = () => {
  waitForFonts();
  const b = BEATS;
  const seq = (beat: {from: number; dur: number}, node: React.ReactNode) => (
    <Sequence from={beat.from} durationInFrames={beat.dur}>
      {node}
    </Sequence>
  );

  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <Background />
      <Music file="audio/ep01-music.wav" volume={0.4} duck={DUCK} />
      <SfxTrack cues={SOUND} />
      <VoiceTrack ep="ep01" spec={VOICE} />

      {seq(b.hook, <HookVideo file="hyperframes/ep01-hook.mp4" />)}

      {seq(
        b.code,
        <>
          <CodePanel
            file="OrderController.php · orders.blade.php"
            markAt={2}
            lines={[
              {code: '// OrderController.php'},
              {code: '$orders = Order::all();'},
              {code: "return view('orders', compact('orders'));"},
              {code: ''},
              {code: '// orders.blade.php'},
              {code: '@foreach ($orders as $order)'},
              {code: '  {{ $order->customer->name }}', mark: 'hot'},
              {code: '@endforeach'},
            ]}
            fontSize={28}
          />
          <Badge text="ຜິດຢູ່ໃສ? 🤔" at={3.6} top={1010} />
        </>,
      )}

      {seq(b.debugbar, <QueryLog from={0} to={501} over={4} start={1.5} />)}

      {seq(
        b.market,
        <>
          <MarketTrips3D seconds={4.2} trips={500} />
          <MarketOverlay />
        </>,
      )}

      {seq(
        b.fix,
        <CodePanel
          file="OrderController.php"
          markAt={1}
          fontSize={26}
          lines={[
            {code: '// OrderController.php'},
            {code: '$orders = Order::all();', mark: 'del'},
            {code: "$orders = Order::with('customer')->get();", mark: 'add'},
            {code: "return view('orders', compact('orders'));"},
          ]}
        />,
      )}

      {seq(
        b.result,
        <>
          <QueryLog from={501} to={2} over={1.2} start={0.3} top={420} good />
          <BigStats />
        </>,
      )}

      {seq(
        b.prevent,
        <>
          <CodePanel
            file="AppServiceProvider.php"
            markAt={1.2}
            fontSize={28}
            lines={[
              {code: 'public function boot(): void'},
              {code: '{'},
              {code: '    Model::preventLazyLoading(', mark: 'add'},
              {code: '        ! app()->isProduction()', mark: 'add'},
              {code: '    );', mark: 'add'},
              {code: '}'},
            ]}
          />
          <Sequence from={s(3.6)} layout="none">
            <div style={{position: 'absolute', top: 360, right: INSET.right + 10}}>
              <LottieCheck size={150} />
            </div>
          </Sequence>
          <Badge text="Save ໄວ້ 📌" at={5.6} top={920} color={COLORS.green} size={56} />
        </>,
      )}

      <Sequence from={b.code.from} layout="none">
        <SeriesTag />
      </Sequence>
      <Captions spec={VOICE} />
    </AbsoluteFill>
  );
};
