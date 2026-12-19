import gsap from 'gsap';
import {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * Drive a GSAP timeline from Remotion's clock.
 *
 * GSAP normally runs on requestAnimationFrame, which a renderer can't capture
 * deterministically. Here the timeline is built paused and seeked to the exact
 * time of the current frame, so preview and render match frame for frame.
 * Selectors inside `build` are scoped to the returned ref.
 */
export const useGsap = <T extends HTMLElement = HTMLDivElement>(
  build: (tl: gsap.core.Timeline) => void,
) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scope = useRef<T>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({paused: true});
      build(timeline);
      tl.current = timeline;
    }, scope);
    return () => ctx.revert();
    // The timeline is built once per mount; animation values come from seeking.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    tl.current?.seek(frame / fps, false);
  }, [frame, fps]);

  return scope;
};
