import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'framer-motion';
import { MOTION_3D } from './constants';
import { useCanHover3D } from './useCanHover3D';

/**
 * Elastic magnetic wrapper for CTAs, nav pills, scroll arrows, and modal actions.
 * Pulls gently toward the cursor (+/- strength px) and snaps back with a spring.
 * Note: sheen overlay is strictly pointer-events-none so child buttons/submits always fire.
 */
const MagneticButton = ({
  children,
  className = '',
  strength = MOTION_3D.magneticStrength,
  sheen = true,
  disabled = false,
  ...rest
}) => {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const canHover = useCanHover3D();
  const active = !disabled && !prefersReducedMotion && canHover;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, MOTION_3D.magneticSpring);
  const y = useSpring(rawY, MOTION_3D.magneticSpring);

  const handleMouseMove = (e) => {
    if (!active || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(Math.max(-1, Math.min(1, relX)) * strength);
    rawY.set(Math.max(-1, Math.min(1, relY)) * strength);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={active ? { x, y } : undefined}
      whileTap={prefersReducedMotion || disabled ? undefined : { scale: 0.96 }}
      className={`group/mag relative inline-flex ${sheen ? 'magnetic-gloss-host' : ''} ${className}`}
      {...rest}
    >
      {children}
      {sheen && !prefersReducedMotion && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden z-10"
        >
          <span className="magnetic-gloss-sweep pointer-events-none" />
        </span>
      )}
    </motion.div>
  );
};

export default MagneticButton;
