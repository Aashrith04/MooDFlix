import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CYBER_EASE, CYBER_DURATION } from './constants';

const STORAGE_KEY = 'moodflix_preloader_seen';

const Preloader = () => {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem(STORAGE_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;

    if (prefersReducedMotion) {
      try {
        sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      setVisible(false);
      return;
    }

    const duration = CYBER_DURATION.preloader;
    const start = performance.now();
    let rafId;
    let closeTimeout;

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Smooth cubic ease-out progress feel
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        try {
          sessionStorage.setItem(STORAGE_KEY, '1');
        } catch {
          // Ignore storage errors
        }
        closeTimeout = setTimeout(() => {
          setVisible(false);
        }, 180);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (closeTimeout) clearTimeout(closeTimeout);
    };
  }, [visible, prefersReducedMotion]);

  const formattedProgress = String(progress).padStart(3, '0');

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="moodflix-preloader"
          initial={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.72, ease: CYBER_EASE }}
          className="fixed inset-0 z-[100] bg-[#060709] text-[#eceff3] flex flex-col justify-between p-6 sm:p-10 select-none overflow-hidden"
          role="status"
          aria-live="polite"
          aria-label="Loading MooDFlix AI"
        >
          {/* Subtle grid backdrop */}
          <div className="pointer-events-none absolute inset-0 editorial-grid-bg opacity-45" />

          {/* Corner hairline frame accents */}
          <div className="pointer-events-none absolute inset-4 sm:inset-6 border border-[#eceff3]/[0.08]" />

          {/* Top Metadata Row */}
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="font-display text-lg sm:text-xl font-bold tracking-tight flex items-baseline gap-1.5">
              <span>MooDFlix</span>
              <span className="text-[#86bece] font-mono text-xs sm:text-sm tracking-[0.2em] uppercase">
                AI
              </span>
            </div>
            <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#eceff3]/60 text-right">
              Multilingual Cinema Engine
            </div>
          </div>

          {/* Center Subtle Calibration Reticle */}
          <div className="relative z-10 flex flex-col items-center justify-center gap-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: CYBER_EASE }}
              className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center"
            >
              <svg
                viewBox="0 0 120 120"
                className="w-full h-full text-[#eceff3]/20"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="60" cy="60" r="46" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
                <circle cx="60" cy="60" r="28" stroke="#86bece" strokeWidth="1" strokeOpacity="0.65" />
                <path d="M60 4V20M60 100V116M4 60H20M100 60H116" stroke="currentColor" strokeWidth="1" />
              </svg>
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 flex items-start justify-center pointer-events-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#86bece] mt-1.5 shadow-glow-cyan-sm" />
              </motion.span>
            </motion.div>
            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#eceff3]/45">
              INDEX · 00 — EMOTION SIGNAL
            </span>
          </div>

          {/* Bottom Metadata & Giant Counter Row */}
          <div className="relative z-10 flex items-end justify-between gap-4 pb-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 font-mono text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[#eceff3]/70">
                <span className="w-1.5 h-1.5 rounded-full bg-[#86bece] animate-pulse" />
                <span>Calibrating emotion vectors</span>
              </div>
              <div className="font-mono text-[10px] tracking-[0.14em] text-[#eceff3]/35 hidden sm:block">
                NLP / SENTENCE-TRANSFORMERS / TMDB
              </div>
            </div>

            <div className="font-display font-bold tabular-nums leading-none tracking-[-0.05em] text-[clamp(3.2rem,11vw,7.5rem)] text-[#eceff3]">
              {formattedProgress}
              <span className="text-[#86bece]">%</span>
            </div>
          </div>

          {/* Razor-thin bottom progress rail */}
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#eceff3]/[0.08]">
            <motion.div
              className="h-full bg-[#86bece] origin-left shadow-glow-cyan-sm"
              style={{ transform: `scaleX(${progress / 100})` }}
              transition={{ duration: 0.05, ease: 'linear' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Preloader;
