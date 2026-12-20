import { useEffect, useState } from 'react';

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);

export type VarTween = {
  /** Tween the CSS custom property toward `value`. */
  set: (value: number) => void;
  kill: () => void;
};

/**
 * Minimal replacement for GSAP's `quickTo`: tweens a numeric CSS custom
 * property on an element, restarting from the current value whenever the
 * target changes (used for the pointer parallax offsets).
 */
export function createVarTween(
  el: HTMLElement,
  name: string,
  duration: number,
  ease: (t: number) => number,
): VarTween {
  let current = 0;
  let target = 0;
  let from = 0;
  let start = 0;
  let raf = 0;
  let running = false;
  let hasValue = false;

  const tick = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / (duration * 1000)));
    current = from + (target - from) * ease(t);
    el.style.setProperty(name, current.toFixed(4));
    if (t < 1) {
      raf = requestAnimationFrame(tick);
    } else {
      running = false;
      raf = 0;
    }
  };

  return {
    set(value: number) {
      if (hasValue && value === target) return;
      hasValue = true;
      target = value;
      from = current;
      start = performance.now();
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    },
    kill() {
      cancelAnimationFrame(raf);
      running = false;
      raf = 0;
    },
  };
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  return matches;
}
