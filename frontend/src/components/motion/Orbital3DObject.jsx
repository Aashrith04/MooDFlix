import React, { useEffect } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import { MOTION_3D } from './constants';
import { useCanHover3D } from './useCanHover3D';

/**
 * Pure CSS 3D nested gyroscope / wireframe cinema-lens rings.
 * Responds to optional scrollProgress MotionValue and subtle mouse parallax.
 */
const Orbital3DObject = ({
  scrollProgress,
  className = '',
  size = 460,
  intensity = 1,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const canHover = useCanHover3D();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPX = useSpring(pointerX, { stiffness: 120, damping: 20, mass: 0.8 });
  const smoothPY = useSpring(pointerY, { stiffness: 120, damping: 20, mass: 0.8 });

  const fallbackProgress = useMotionValue(0);
  const progress = scrollProgress || fallbackProgress;

  // Scroll-driven 3D camera shift & unfolding depth
  const scrollRotX = useTransform(progress, [0, 0.35, 0.7, 1], [18, 42, 62, 24]);
  const scrollRotY = useTransform(progress, [0, 0.5, 1], [-16, 28, -10]);
  const scrollScale = useTransform(progress, [0, 0.3, 0.65, 1], [1, 1.16, 0.88, 0.76]);
  const ringSpread = useTransform(progress, [0, 0.45, 1], [1, 1.28, 0.92]);

  const mouseRotY = useTransform(smoothPX, [-1, 1], [-12 * intensity, 12 * intensity]);
  const mouseRotX = useTransform(smoothPY, [-1, 1], [10 * intensity, -10 * intensity]);

  useEffect(() => {
    if (prefersReducedMotion || !canHover) return undefined;
    const handleMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerX.set(nx);
      pointerY.set(ny);
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [prefersReducedMotion, canHover, pointerX, pointerY]);

  const ticks = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <div
      aria-hidden="true"
      style={{
        perspective: '1200px',
        width: size,
        height: size,
      }}
      className={`pointer-events-none select-none flex items-center justify-center ${className}`}
    >
      <motion.div
        style={
          prefersReducedMotion
            ? { transformStyle: 'preserve-3d', transform: 'rotateX(26deg) rotateY(-18deg)' }
            : {
                rotateX: scrollRotX,
                rotateY: scrollRotY,
                scale: scrollScale,
                transformStyle: 'preserve-3d',
              }
        }
        className="relative w-full h-full flex items-center justify-center will-change-transform"
      >
        <motion.div
          style={
            !prefersReducedMotion && canHover
              ? {
                  rotateX: mouseRotX,
                  rotateY: mouseRotY,
                  transformStyle: 'preserve-3d',
                }
              : { transformStyle: 'preserve-3d' }
          }
          className="relative w-full h-full flex items-center justify-center"
        >
          {/* Outer Axis Tick Ring (XY plane) */}
          <motion.div
            style={
              prefersReducedMotion
                ? { transformStyle: 'preserve-3d' }
                : { scale: ringSpread, transformStyle: 'preserve-3d' }
            }
            className={`absolute w-[92%] h-[92%] rounded-full border border-[#eceff3]/[0.14] ${
              prefersReducedMotion ? '' : 'orbital-spin-a'
            }`}
          >
            {ticks.map((deg) => (
              <span
                key={deg}
                style={{
                  transform: `rotate(${deg}deg) translateY(-50%)`,
                  top: '50%',
                  left: '50%',
                }}
                className="absolute w-[1px] h-full -translate-x-1/2 pointer-events-none"
              >
                <span className="block w-px h-2.5 bg-[#86bece]/55 mx-auto" />
              </span>
            ))}
            <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#86bece] shadow-[0_0_16px_rgba(134,190,206,0.9)]" />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#eceff3]/75" />
          </motion.div>

          {/* Gyro Ring 1 (Tilted 68deg X) */}
          <div
            style={{
              transform: 'rotateX(68deg) rotateZ(12deg)',
              transformStyle: 'preserve-3d',
            }}
            className="absolute w-[84%] h-[84%] rounded-full"
          >
            <div
              className={`w-full h-full rounded-full border border-[#86bece]/45 shadow-[inset_0_0_32px_rgba(134,190,206,0.08)] ${
                prefersReducedMotion ? '' : 'orbital-spin-b'
              }`}
              style={{ animationDuration: `${MOTION_3D.orbitalSpeedSec * 0.78}s` }}
            >
              <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#86bece] shadow-[0_0_18px_rgba(134,190,206,0.95)]" />
              <span className="absolute top-1/2 -left-1 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#eceff3]/70" />
            </div>
          </div>

          {/* Gyro Ring 2 (Tilted 58deg Y) */}
          <div
            style={{
              transform: 'rotateY(58deg) rotateX(22deg)',
              transformStyle: 'preserve-3d',
            }}
            className="absolute w-[70%] h-[70%] rounded-full"
          >
            <div
              className={`w-full h-full rounded-full border border-dashed border-[#eceff3]/28 ${
                prefersReducedMotion ? '' : 'orbital-spin-c'
              }`}
              style={{ animationDuration: `${MOTION_3D.orbitalSpeedSec * 0.62}s` }}
            >
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#eceff3] shadow-[0_0_14px_rgba(236,239,243,0.85)]" />
            </div>
          </div>

          {/* Inner Cinema Lens Aperture Ring */}
          <div
            style={{ transform: 'translateZ(36px)', transformStyle: 'preserve-3d' }}
            className="relative w-[42%] h-[42%] rounded-full border border-[#86bece]/55 bg-[#060709]/35 shadow-[0_0_40px_rgba(134,190,206,0.12)] flex items-center justify-center"
          >
            <div className="w-[72%] h-[72%] rounded-full border border-[#eceff3]/15 flex items-center justify-center">
              <div className="w-[38%] h-[38%] rounded-full border border-[#86bece]/70 bg-[#86bece]/[0.08] shadow-[0_0_24px_rgba(134,190,206,0.35)]" />
            </div>
          </div>

          {/* Deep Back Reference Ring */}
          <div
            style={{ transform: 'translateZ(-48px)' }}
            className="absolute w-[56%] h-[56%] rounded-full border border-[#eceff3]/[0.09]"
          />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Orbital3DObject;
