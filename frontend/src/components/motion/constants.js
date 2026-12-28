// Shared motion curves, durations, 3D tuning constants, and editorial labels.
// Tune CYBER_EASE, MOTION_3D, or CYBER_DURATION here to adjust feel globally.

export const CYBER_EASE = [0.33, 1, 0.68, 1];

export const CYBER_DURATION = {
  fast: 0.25,
  base: 0.35,
  medium: 0.55,
  slow: 0.85,
  scramble: 450,
  preloader: 1450,
  curtainClose: 0.38,
  curtainHold: 0.26,
  curtainOpen: 0.42,
};

// Central 3D tuning knobs
export const MOTION_3D = {
  cardMaxTilt: 10,          // degrees for MovieCard / hero tilt cards
  subtleMaxTilt: 6,         // degrees for stat / timeline / feature cards
  sheenOpacity: 0.14,       // specular holographic sheen alpha (ice-cyan)
  magneticStrength: 6,      // max px magnetic pull for MagneticButton
  spring: { stiffness: 260, damping: 24, mass: 0.5 },
  magneticSpring: { stiffness: 320, damping: 22, mass: 0.4 },
  orbitalSpeedSec: 28,      // base duration for outer 3D gyroscope orbit
};

export const CYBER_TRANSITION = {
  duration: CYBER_DURATION.base,
  ease: CYBER_EASE,
};

export const CYBER_REVEAL = {
  duration: CYBER_DURATION.medium,
  ease: CYBER_EASE,
};

export const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+#';

export const ROUTE_LABELS = {
  '/': 'DISCOVER',
  '/recommendations': 'RECOMMENDATIONS',
  '/favorites': 'FAVORITES',
  '/history': 'HISTORY',
  '/about': 'ABOUT',
};

export const getRouteLabel = (path = '/') => {
  if (ROUTE_LABELS[path]) return ROUTE_LABELS[path];
  const cleaned = path.replace(/^\//, '').replace(/-/g, ' ').trim();
  return cleaned ? cleaned.toUpperCase() : 'DISCOVER';
};
