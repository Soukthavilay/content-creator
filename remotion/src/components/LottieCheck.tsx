import {Lottie, type LottieAnimationData} from '@remotion/lottie';
import checkData from '../../public/lottie/check.json';

/** Lightweight Lottie (JSON vector) check mark. Swap the JSON for any LottieFiles export. */
export const LottieCheck: React.FC<{size?: number}> = ({size = 360}) => (
  <div style={{width: size, height: size}}>
    <Lottie animationData={checkData as unknown as LottieAnimationData} loop={false} />
  </div>
);
