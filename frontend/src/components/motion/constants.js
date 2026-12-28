// Shared motion curves, durations, and editorial labels for MooDFlix AI.
// Tune CYBER_EASE or durations here to adjust motion feel globally.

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
