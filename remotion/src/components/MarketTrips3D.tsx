import {ThreeCanvas} from '@remotion/three';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from '../lib/theme';

/**
 * Three.js: a cart runs between "home" (the app) and the "market" (the database),
 * one trip per order, faster and faster. Trips are a pure function of the frame.
 */
export const MarketTrips3D: React.FC<{seconds: number; trips: number}> = ({seconds, trips}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  // progress in "trips", accelerating: t^2 curve so the first trips are slow enough to read
  const p = Math.min(trips, trips * (t / seconds) ** 2.2);
  const leg = p % 1; // 0..1 one round trip
  const x = -3.2 + 6.4 * (leg < 0.5 ? leg * 2 : (1 - leg) * 2);
  const hop = Math.abs(Math.sin(leg * Math.PI * 2)) * 0.6;
  const orbit = interpolate(t, [0, seconds], [-0.35, 0.35]);

  return (
    <ThreeCanvas width={width} height={height} style={{position: 'absolute', inset: 0}} camera={{fov: 38, position: [0, 6, 30]}}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 8, 6]} intensity={2} />
      <group rotation={[0.2, orbit, 0]} position={[0, 0.9, 0]} scale={1.05}>
        {/* road */}
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[9, 0.1, 1.6]} />
          <meshStandardMaterial color="#26324a" />
        </mesh>
        {/* home = app */}
        <mesh position={[-4, 0.8, 0]}>
          <boxGeometry args={[1.6, 1.6, 1.6]} />
          <meshStandardMaterial color={COLORS.dev} />
        </mesh>
        <mesh position={[-4, 1.95, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[1.35, 0.9, 4]} />
          <meshStandardMaterial color="#2b6cb0" />
        </mesh>
        {/* market = database */}
        <mesh position={[4, 0.9, 0]}>
          <cylinderGeometry args={[0.95, 0.95, 1.8, 32]} />
          <meshStandardMaterial color={COLORS.client} />
        </mesh>
        <mesh position={[4, 1.85, 0]}>
          <cylinderGeometry args={[0.95, 0.95, 0.12, 32]} />
          <meshStandardMaterial color="#ffd29a" />
        </mesh>
        {/* cart */}
        <mesh position={[x, 0.45 + hop, 0]} rotation={[0, 0, leg < 0.5 ? -0.1 : 0.1]}>
          <boxGeometry args={[0.8, 0.5, 0.6]} />
          <meshStandardMaterial color={COLORS.green} />
        </mesh>
      </group>
    </ThreeCanvas>
  );
};

export const tripsDone = (t: number, seconds: number, trips: number) => Math.min(trips, Math.floor(trips * (t / seconds) ** 2.2));
