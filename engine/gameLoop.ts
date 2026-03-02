import { useCallback, useEffect, useRef } from 'react';

const TARGET_FPS = 60;
const FRAME_TIME = 1000 / TARGET_FPS;
const MAX_DELTA = FRAME_TIME * 3;

export type UpdateFn = (dt: number) => void;

export function useGameLoop(
  update: UpdateFn,
  isRunning: boolean = true
) {
  const rafId = useRef<number | null>(null);
  const lastTime = useRef<number>(0);
  const updateRef = useRef<UpdateFn>(update);
  updateRef.current = update;

  const tick = useCallback((timestamp: number) => {
    if (lastTime.current === 0) {
      lastTime.current = timestamp;
    }

    let rawDelta = timestamp - lastTime.current;
    lastTime.current = timestamp;

    if (rawDelta > MAX_DELTA) {
      rawDelta = FRAME_TIME;
    }

    const dt = rawDelta / 1000;

    updateRef.current(dt);

    rafId.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (!isRunning) {
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
      return;
    }

    lastTime.current = 0;
    rafId.current = requestAnimationFrame(tick);

    return () => {
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
    };
  }, [isRunning, tick]);
}
