import { useEffect, useState } from 'react';

/**
 * Returns true only on devices supporting hover + fine pointer (mouse/trackpad).
 * Keeps touch-only mobile devices free of stuck 3D pointer tilt states.
 */
export const useCanHover3D = () => {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    if (mq.addEventListener) {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  return canHover;
};
