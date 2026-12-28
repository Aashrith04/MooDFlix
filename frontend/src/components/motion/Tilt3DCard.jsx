import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
  useReducedMotion,
} from 'framer-motion';
import CrosshairReticles from './CrosshairReticles';
import { MOTION_3D } from './constants';
import { useCanHover3D } from './useCanHover3D';

/**
 * GPU-accelerated 3D tilt card with pointer-tracking specular holographic sheen,
 * real CSS translateZ parallax support for child layers, and hover corner reticles.
 */
const Tilt3DCard = ({
  children,
  className = '',
  innerClassName = '',
  maxTilt = MOTION_3D.cardMaxTilt,
  sheenOpacity = MOTION_3D.sheenOpacity,
  perspective = 1000,
  reticles = true,
  reticleSize = 'xs',
  glare = true,
  disabled = false,
  ...rest
}) => {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const canHover = useCanHover3D();
  const isEnabled = !disabled && !prefersReducedMotion && canHover;

  const [isHovered, setIsHovered] = useState(false);

  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);

  const smoothX = useSpring(rawX, MOTION_3D.spring);
  const smoothY = useSpring(rawY, MOTION_3D.spring);

  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);

  const sheenX = useTransform(smoothX, [0, 1], [0, 100]);
  const sheenY = useTransform(smoothY, [0, 1], [0, 100]);
  const sheenBg = useMotionTemplate`radial-gradient(360px circle at ${sheenX}% ${sheenY}%, rgba(134, 190, 206, ${sheenOpacity}), rgba(236, 239, 243, ${sheenOpacity * 0.25}) 42%, transparent 72%)`;

  const handleMouseMove = (e) => {
    if (!isEnabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    rawX.set(px);
    rawY.set(py);
  };

  const handleMouseEnter = () => {
    if (!isEnabled) return;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rawX.set(0.5);
    rawY.set(0.5);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: `${perspective}px` }}
      className={`relative ${className}`}
      {...rest}
    >
      <motion.div
        style={
          isEnabled
            ? {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className={`relative w-full h-full will-change-transform ${innerClassName}`}
      >
        {children}

        {/* Specular Holographic Cursor Sheen */}
        {glare && isEnabled && (
          <motion.div
            aria-hidden="true"
            style={{
              background: sheenBg,
              opacity: isHovered ? 1 : 0,
            }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 mix-blend-screen"
          />
        )}

        {/* Glowing Ice-Cyan Corner Reticles */}
        {reticles && (
          <div
            aria-hidden="true"
            style={isEnabled ? { transform: 'translateZ(20px)' } : undefined}
            className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-300 ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <CrosshairReticles size={reticleSize} active />
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Tilt3DCard;
