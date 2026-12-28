import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { CYBER_DURATION, SCRAMBLE_CHARS } from './constants';

/**
 * Viewport-triggered cipher/scramble decode heading component.
 * Settles to the exact target text in ~450ms (once per mount).
 */
const ScrambleText = ({
  text,
  as: Component = 'span',
  className = '',
  duration = CYBER_DURATION.scramble,
  delay = 0,
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const prefersReducedMotion = useReducedMotion();
  const [displayText, setDisplayText] = useState(text);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayText(text);
      return;
    }
    if (!isInView || !text) return;

    let rafId;
    let delayTimer;
    const target = String(text);

    const runScramble = () => {
      const start = performance.now();

      const step = (now) => {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / duration);
        const settledCount = Math.floor(progress * target.length);

        let next = '';
        for (let i = 0; i < target.length; i++) {
          const ch = target[i];
          if (ch === ' ' || ch === '\n' || i < settledCount) {
            next += ch;
          } else {
            next += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          }
        }

        setDisplayText(next);

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setDisplayText(target);
        }
      };

      rafId = requestAnimationFrame(step);
    };

    if (delay > 0) {
      delayTimer = setTimeout(runScramble, delay);
    } else {
      runScramble();
    }

    return () => {
      if (delayTimer) clearTimeout(delayTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isInView, text, duration, delay, prefersReducedMotion]);

  return (
    <Component ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">{displayText}</span>
    </Component>
  );
};

export default ScrambleText;
