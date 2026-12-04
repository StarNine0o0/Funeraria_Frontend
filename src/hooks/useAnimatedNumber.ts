import { useState, useEffect } from 'react';

interface AnimatedNumberOptions {
  duration?: number;
  enabled?: boolean;
}

const DEFAULT_ANIMATION_MS = 750;

export const useAnimatedNumber = (
  target: number,
  options: AnimatedNumberOptions = {}
): number => {
  const { duration = DEFAULT_ANIMATION_MS, enabled = true } = options;
  const [displayValue, setDisplayValue] = useState<number>(0);

  useEffect(() => {
    if (!enabled) {
      setDisplayValue(0);
      return;
    }

    let frameId: number;
    const startValue = 0;
    const startTime = performance.now();

    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(startValue + (target - startValue) * eased);

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration, enabled]);

  return displayValue;
};