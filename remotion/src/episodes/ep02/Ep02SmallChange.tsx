import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {ChatBubbles} from '../../components/ChatBubble';
import {Clock} from '../../components/Clock';
import {CodeEditor} from '../../components/CodeEditor';
import {FileStorm3D} from '../../components/FileStorm3D';
import {HookVideo} from '../../components/HookVideo';
import {LottieCheck} from '../../components/LottieCheck';
import {RoleTag} from '../../components/RoleTag';
import {type Cue, Music, SfxTrack, type VoiceSpec, VoiceTrack} from '../../components/Sfx';
import voiceJson from './voice.json';
import {Subtitle} from '../../components/Subtitle';
import {waitForFonts} from '../../lib/fonts';
import {COLORS, FONTS, SAFE} from '../../lib/theme';
import {useGsap} from '../../lib/useGsap';

/**
 * ຕອນ 2: "ແກ້ນ້ອຍດຽວ ແຄ່ປ່ຽນສີປຸ່ມ" (POV skit, 25s).
 * Script: https://claude.ai/artifact/3ydCug1mpJPty8hAQLPrCt
 *
 * Fully animated version: no filming needed. Beats follow the script table.
 * Hook (0-3s) comes from HyperFrames; the rest is Remotion + GSAP + Three.js + Lottie.
 */

const s = (sec: number) => Math.round(sec * 30);

export const BEATS = {
  hook: {from: s(0), dur: s(3)},
  devConfident: {from: s(3), dur: s(3)},
  sms: {from: s(6), dur: s(4)},
  stare: {from: s(10), dur: s(4)},
  demo: {from: s(14), dur: s(4)},
  storm: {from: s(18), dur: s(4)},
  done: {from: s(22), dur: s(3)},
};
export const EP02_DURATION = s(25);

// Sound cues in episode seconds. Each one sits on a visual event above;
// move the visual, move its cue. Music (scripts/gen-audio.mjs) stops dead for the stare at 10-14s.
// Lao voice-over (Chanthavong). Text, timing and length live in voice.json; scripts/gen-voice.py makes the MP3s.
const VOICE = voiceJson as VoiceSpec;
const DUCK = VOICE.lines.map((l) => [l.at + 0.15, l.at + (l.dur ?? 2) - 0.4] as [number, number]);

const SOUND: Cue[] = [
  {at: 0, sfx: 'ring', volume: 0.3},
  {at: 0.1, sfx: 'whoosh', volume: 0.5},
  {at: 0.35, sfx: 'whoosh', volume: 0.5},
  {at: 0.85, sfx: 'pop'},
  {at: 3.0, sfx: 'whoosh', volume: 0.35},
  {at: 3.2, sfx: 'typing', volume: 0.35},
  {at: 6.0, sfx: 'tick', volume: 0.6},
  {at: 6.65, sfx: 'pop'},
  {at: 10.0, sfx: 'scratch', volume: 0.9},
  {at: 10.1, sfx: 'pop', volume: 0.6},
  {at: 11.0, sfx: 'tick', volume: 0.35},
  {at: 11.6, sfx: 'bloop', volume: 0.7},
  {at: 12.0, sfx: 'tick', volume: 0.35},
  {at: 13.0, sfx: 'tick', volume: 0.35},
  {at: 14.0, sfx: 'tick', volume: 0.6},
  {at: 14.65, sfx: 'pop'},
  {at: 16.15, sfx: 'pop'},
  {at: 18.0, sfx: 'whoosh', volume: 0.6},
  {at: 18.0, sfx: 'typingFast', volume: 0.45},
  {at: 22.0, sfx: 'pop', volume: 0.7},
  {at: 22.7, sfx: 'click'},
  {at: 22.85, sfx: 'ding', volume: 0.8},
  {at: 23.8, sfx: 'thud', volume: 0.9},
];

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const shift = interpolate(frame, [0, EP02_DURATION], [0, 240]);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(1200px 900px at 50% ${30 + shift / 12}%, #1a2440 0%, ${COLORS.bg} 70%)`,
      }}
    >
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

const Stare: React.FC = () => {
  const ref = useGsap((tl) => {
    tl.fromTo('.face', {scale: 0.2, rotation: -20, opacity: 0}, {scale: 1, rotation: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.8)'}, 0.1);
    // slow push-in during the silence
    tl.to('.face', {scale: 1.35, duration: 3, ease: 'none'}, 0.6);
    tl.fromTo('.sweat', {y: -20, opacity: 0}, {y: 90, opacity: 1, duration: 1.2, ease: 'power1.in'}, 1.6);
    tl.fromTo('.dots', {opacity: 0}, {opacity: 1, duration: 0.2, repeat: 5, yoyo: true}, 0.6);
  });
  return (
    <AbsoluteFill ref={ref} style={{alignItems: 'center', justifyContent: 'center'}}>
      <div className="face" style={{fontSize: 300, position: 'relative', marginTop: -380, marginLeft: -90}}>
        🙂
        <span className="sweat" style={{position: 'absolute', right: -10, top: 30, fontSize: 110}}>
          💧
        </span>
      </div>
      <div className="dots" style={{fontFamily: FONTS.lao, fontSize: 52, color: COLORS.muted, marginTop: 60, marginLeft: -90}}>
        (ງຽບ...)
      </div>
    </AbsoluteFill>
  );
};

const FILES = [
  'create_sms_logs_table.php',
  'SmsLog.php',
  'SendSmsJob.php',
  'SmsService.php',
  'ButtonController.php',
  'ButtonClicked.php',
  'LogButtonClick.php',
  'AuditLogResource.php',
  'sms.php',
  'AuditTrail.tsx',
  'GreenButton.tsx',
  'SmsServiceTest.php',
];

const StormOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const count = Math.min(FILES.length, Math.floor(frame / 7) + 1);
  const ref = useGsap((tl) => {
    tl.fromTo('.counter', {scale: 0.5, opacity: 0}, {scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)'}, 0);
    tl.to('.counter', {scale: 1.15, duration: 0.12, yoyo: true, repeat: 1}, 2.6);
  });
  return (
    <AbsoluteFill ref={ref}>
      <div style={{position: 'absolute', left: SAFE.left, top: 480, fontFamily: FONTS.mono, fontSize: 28, lineHeight: 1.45}}>
        {FILES.slice(0, count).map((f, i) => (
          <div key={f} style={{color: i === count - 1 ? COLORS.green : COLORS.muted, opacity: interpolate(frame - i * 7, [0, 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
            + {f}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: SAFE.left, top: 1080}}>
        <div
          className="counter"
          style={{
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 54,
            color: COLORS.ink,
            background: COLORS.danger,
            padding: '14px 40px',
            borderRadius: 22,
          }}
        >
          {count} files changed
        </div>
      </div>
      <div style={{position: 'absolute', left: SAFE.left, top: 400, fontFamily: FONTS.mono, fontSize: 40, color: COLORS.ink, opacity: Math.floor(frame / (fps / 4)) % 2 ? 1 : 0.4}}>
        ⌨️ x8
      </div>
    </AbsoluteFill>
  );
};

const Finale: React.FC = () => {
  const ref = useGsap((tl) => {
    tl.fromTo('.btn', {scale: 0, rotation: -8}, {scale: 1, rotation: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)'}, 0);
    tl.to('.btn', {scale: 0.9, duration: 0.08, yoyo: true, repeat: 1}, 0.7);
    tl.fromTo('.check', {opacity: 0}, {opacity: 1, duration: 0.01}, 0.85);
    tl.fromTo('.stamp', {scale: 3, opacity: 0, rotation: 12}, {scale: 1, opacity: 1, rotation: -6, duration: 0.3, ease: 'power4.in'}, 1.5);
  });
  return (
    <AbsoluteFill ref={ref}>
      <div style={{position: 'absolute', left: SAFE.left, right: 1080 - SAFE.right, top: 470, display: 'flex', justifyContent: 'center'}}>
        <div
          className="btn"
          style={{
            fontFamily: FONTS.lao,
            fontWeight: 900,
            fontSize: 64,
            color: '#062b14',
            background: COLORS.green,
            padding: '34px 90px',
            borderRadius: 30,
            boxShadow: `0 0 80px ${COLORS.green}88, 0 16px 0 #15803d`,
          }}
        >
          ສົ່ງ
        </div>
      </div>
      <Sequence from={Math.round(0.85 * 30)} layout="none">
        <div className="check" style={{position: 'absolute', left: SAFE.left, right: 1080 - SAFE.right, top: 640, display: 'flex', justifyContent: 'center'}}>
          <LottieCheck size={240} />
        </div>
      </Sequence>
      <div style={{position: 'absolute', left: SAFE.left, right: 1080 - SAFE.lowerRight, top: 1110, display: 'flex', justifyContent: 'center'}}>
        <div
          className="stamp"
          style={{
            fontFamily: FONTS.lao,
            fontWeight: 900,
            fontSize: 60,
            color: COLORS.green,
            border: `8px solid ${COLORS.green}`,
            borderRadius: 20,
            padding: '6px 36px',
          }}
        >
          ນ້ອຍດຽວ ✅
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Ep02SmallChange: React.FC = () => {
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
      <Music file="audio/ep02-music.wav" volume={0.45} duck={DUCK} />
      <SfxTrack cues={SOUND} />
      <VoiceTrack ep="ep02" spec={VOICE} volume={1} />

      {seq(b.hook, <HookVideo file="hyperframes/ep02-hook.mp4" />)}

      {seq(
        b.devConfident,
        <>
          <RoleTag role="dev" />
          <CodeEditor file="button.css" code={`.btn-send {\n  background: #22c55e;\n}`} start={0.2} cps={30} />
          <Subtitle text="ສະບາຍ, 5 ນາທີ. 😎" color={COLORS.dev} delay={0.5} />
        </>,
      )}

      {seq(
        b.sms,
        <>
          <RoleTag role="client" />
          <ChatBubbles lines={['ແລ້ວກົດແລ້ວ ໃຫ້ມັນສົ່ງ SMS ຫາລູກຄ້ານຳເດີ້ 📱']} />
        </>,
      )}

      {seq(
        b.stare,
        <>
          <RoleTag role="dev" />
          <Stare />
        </>,
      )}

      {seq(
        b.demo,
        <>
          <RoleTag role="client" />
          <ChatBubbles lines={['ແລະ ເກັບປະຫວັດວ່າ ໃຜກົດ ວັນໃດ 📋', 'ອາທິດໜ້າ demo ໃຫ້ນາຍເບິ່ງເນາະ 🙏']} gap={1.5} />
        </>,
      )}

      {seq(
        b.storm,
        <>
          <FileStorm3D count={12} />
          <StormOverlay />
        </>,
      )}

      {seq(
        b.done,
        <>
          <RoleTag role="dev" />
          <Finale />
          <Subtitle text="ປຸ່ມຂຽວແລ້ວເດີ້ 🙂" color={COLORS.green} delay={0.3} y={960} />
        </>,
      )}

      {/* Clock runs from the dev's first line. Fast-forward during the file storm. */}
      <Sequence from={b.devConfident.from} layout="none">
        <Clock
          keys={[
            {frame: 0, minutes: 9 * 60},
            {frame: b.sms.from - b.devConfident.from, minutes: 9 * 60 + 5},
            {frame: b.demo.from - b.devConfident.from, minutes: 9 * 60 + 7},
            {frame: b.storm.from - b.devConfident.from + 6, minutes: 9 * 60 + 7},
            {frame: b.done.from - b.devConfident.from, minutes: 23 * 60 + 48, ramp: true},
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
