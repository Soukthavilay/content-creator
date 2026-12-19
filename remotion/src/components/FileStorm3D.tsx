import {ThreeCanvas} from '@remotion/three';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from '../lib/theme';

const FILE_COLORS = ['#4da3ff', '#22c55e', '#ff9f43', '#ff5c7a', '#a78bfa', '#facc15'];

/**
 * Three.js scene: 12 "files" fly in from all directions and stack into a tower
 * while the camera orbits. Every value is derived from the frame number, so it renders deterministically.
 */
export const FileStorm3D: React.FC<{count?: number}> = ({count = 12}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const orbit = interpolate(frame, [0, 4 * fps], [0.6, 2.2]);

  return (
    <ThreeCanvas width={width} height={height} style={{position: 'absolute', inset: 0}} camera={{fov: 40, position: [0, 1, 26]}}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 6]} intensity={2.2} />
      <pointLight position={[-6, -2, 6]} intensity={40} color={COLORS.dev} />
      <group rotation={[0.25, orbit, 0]} position={[2.4, -0.6, 0]} scale={0.9}>
        {Array.from({length: count}).map((_, i) => {
          const delay = i * 7; // one file every ~0.23s
          const p = spring({frame: frame - delay, fps, config: {damping: 14, stiffness: 90}});
          const angle = (i / count) * Math.PI * 2 * 1.7;
          const from: [number, number, number] = [Math.cos(angle) * 14, 10 + (i % 3) * 3, Math.sin(angle) * 14];
          const to: [number, number, number] = [((i % 2) - 0.5) * 0.25, i * 0.42, 0];
          const pos = from.map((f, k) => interpolate(p, [0, 1], [f, to[k]])) as [number, number, number];
          const spin = interpolate(p, [0, 1], [Math.PI * 3, (i % 4) * 0.18]);
          return (
            <mesh key={i} position={pos} rotation={[0, spin, interpolate(p, [0, 1], [1.2, 0])]} scale={p > 0.001 ? 1 : 0}>
              <boxGeometry args={[3.2, 0.32, 2.2]} />
              <meshStandardMaterial color={FILE_COLORS[i % FILE_COLORS.length]} roughness={0.35} metalness={0.15} />
            </mesh>
          );
        })}
      </group>
    </ThreeCanvas>
  );
};
