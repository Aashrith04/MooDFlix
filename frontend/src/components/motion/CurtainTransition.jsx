import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CYBER_EASE, CYBER_DURATION, getRouteLabel } from './constants';
import { CurtainContext } from './curtainContext';

/**
 * Split dark horizontal shutter wipe transition edged with a razor-thin #86bece line.
 * Flashes the target route name in oversized outlined Space Grotesk typography.
 */
const CurtainTransition = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const [phase, setPhase] = useState('idle'); // 'idle' | 'closing' | 'opening'
  const [label, setLabel] = useState('DISCOVER');
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const navigateWithCurtain = useCallback(
    (to, options = {}) => {
      const targetPath = typeof to === 'string' ? to : to?.pathname || '/';
      if (targetPath === location.pathname && !options.state) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (prefersReducedMotion || phase !== 'idle') {
        navigate(to, options);
        window.scrollTo({ top: 0 });
        return;
      }

      clearTimers();
      setLabel(options.curtainLabel || getRouteLabel(targetPath));
      setPhase('closing');

      const closeMs = Math.round(CYBER_DURATION.curtainClose * 1000);
      const holdMs = Math.round(CYBER_DURATION.curtainHold * 1000);
      const openMs = Math.round(CYBER_DURATION.curtainOpen * 1000);

      const t1 = setTimeout(() => {
        navigate(to, options.state ? { state: options.state } : undefined);
        window.scrollTo({ top: 0 });
      }, closeMs + Math.round(holdMs * 0.45));

      const t2 = setTimeout(() => {
        setPhase('opening');
      }, closeMs + holdMs);

      const t3 = setTimeout(() => {
        setPhase('idle');
      }, closeMs + holdMs + openMs + 60);

      timersRef.current = [t1, t2, t3];
    },
    [location.pathname, navigate, phase, prefersReducedMotion]
  );

  const isActive = phase !== 'idle';

  return (
    <CurtainContext.Provider value={{ navigateWithCurtain, isTransitioning: isActive }}>
      {children}

      <AnimatePresence>
        {isActive && (
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[90] pointer-events-none overflow-hidden"
          >
            {/* Top Shutter Half */}
            <motion.div
              initial={{ y: '-100%' }}
              animate={{ y: phase === 'closing' ? '0%' : '-100%' }}
              transition={{
                duration:
                  phase === 'closing'
                    ? CYBER_DURATION.curtainClose
                    : CYBER_DURATION.curtainOpen,
                ease: CYBER_EASE,
              }}
              className="absolute top-0 left-0 right-0 h-1/2 bg-[#060709] border-b border-[#86bece]/80 shadow-[0_1px_18px_rgba(134,190,206,0.35)]"
            />

            {/* Bottom Shutter Half */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: phase === 'closing' ? '0%' : '100%' }}
              transition={{
                duration:
                  phase === 'closing'
                    ? CYBER_DURATION.curtainClose
                    : CYBER_DURATION.curtainOpen,
                ease: CYBER_EASE,
              }}
              className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#060709] border-t border-[#86bece]/80 shadow-[0_-1px_18px_rgba(134,190,206,0.35)]"
            />

            {/* Target Route Outlined Display Flash */}
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{
                  opacity: phase === 'closing' ? 1 : 0,
                  scale: phase === 'closing' ? 1 : 1.03,
                  y: phase === 'closing' ? 0 : -8,
                }}
                transition={{
                  duration: 0.28,
                  delay: phase === 'closing' ? 0.14 : 0,
                  ease: CYBER_EASE,
                }}
                className="text-center"
              >
                <div className="font-mono text-[10px] uppercase tracking-[0.35em] text-[#86bece] mb-2">
                  Routing // MooDFlix AI
                </div>
                <div className="font-display font-bold uppercase tracking-[-0.04em] leading-none text-stroke-ink text-[clamp(2.4rem,9vw,7.5rem)]">
                  {label}
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </CurtainContext.Provider>
  );
};

export default CurtainTransition;
