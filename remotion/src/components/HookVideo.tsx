import {AbsoluteFill, getStaticFiles, OffthreadVideo, staticFile} from 'remotion';
import {COLORS, FONTS} from '../lib/theme';

/**
 * The opening hook is built in HyperFrames (plain HTML + GSAP) and rendered to MP4 first,
 * then dropped in here. See hyperframes/<episode>-hook/ and scripts/render.sh.
 * If the file is missing (fresh clone, Studio preview) we show a placeholder instead of crashing.
 */
export const HookVideo: React.FC<{file: string}> = ({file}) => {
  const exists = getStaticFiles().some((f) => f.name === file);
  if (exists) {
    return (
      <AbsoluteFill>
        <OffthreadVideo src={staticFile(file)} muted />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: COLORS.bgSoft}}>
      <div style={{fontFamily: FONTS.lao, fontSize: 44, color: COLORS.muted, textAlign: 'center', padding: 80}}>
        Hook ຍັງບໍ່ທັນ render
        <br />
        ແລ່ນ ./scripts/render.sh ກ່ອນ
      </div>
    </AbsoluteFill>
  );
};
