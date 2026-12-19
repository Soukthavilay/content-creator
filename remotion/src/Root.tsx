import {Composition} from 'remotion';
import {Ep02SmallChange, EP02_DURATION} from './episodes/ep02/Ep02SmallChange';
import {VERTICAL} from './lib/theme';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Ep02SmallChange"
        component={Ep02SmallChange}
        durationInFrames={EP02_DURATION}
        fps={VERTICAL.fps}
        width={VERTICAL.width}
        height={VERTICAL.height}
      />
    </>
  );
};
