import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CYBER_EASE } from './constants';
import { useCanHover3D } from './useCanHover3D';

/**
 * Tactile 3D wrapper for every selectable option:
 * chips, strategy mode tabs, format toggles, filters, and action pills.
 */
const KineticOptionPill = ({
  children,
  active = false,
  className = '',
  contentClassName = 'inline-flex items-center justify-center gap-2',
  onClick,
  type = 'button',
  disabled = false,
  layoutId,
  activePillClassName = 'bg-[#f0f0eb]',
  title,
  'aria-label': ariaLabel,
  'aria-pressed': ariaPressed,
  'aria-expanded': ariaExpanded,
  ...rest
}) => {
  const prefersReducedMotion = useReducedMotion();
  const canHover = useCanHover3D();
  const enable3D = !prefersReducedMotion && canHover && !disabled;

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      title={title}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed !== undefined ? ariaPressed : active}
      aria-expanded={ariaExpanded}
      style={
        !prefersReducedMotion
          ? {
              transformPerspective: 650,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      whileHover={
        enable3D
          ? {
              y: -2,
              rotateX: 8,
              transition: { duration: 0.22, ease: CYBER_EASE },
            }
          : undefined
      }
      whileTap={
        !prefersReducedMotion && !disabled
          ? {
              scale: 0.95,
              rotateX: -6,
              transition: { duration: 0.12, ease: CYBER_EASE },
            }
          : undefined
      }
      className={`group/pill relative overflow-hidden isolate transition-shadow duration-300 ${
        active ? 'shadow-[0_0_0_1px_rgba(134,190,206,0.55),0_6px_18px_rgba(134,190,206,0.16)]' : ''
      } ${className}`}
      {...rest}
    >
      {/* Optional Framer Motion shared layoutId sliding active background */}
      {layoutId && active && (
        <motion.span
          layoutId={layoutId}
          transition={{ duration: 0.35, ease: CYBER_EASE }}
          className={`absolute inset-0 -z-10 rounded-[inherit] ${activePillClassName}`}
        />
      )}

      {/* Ice-cyan sliding edge sheen sweep on hover */}
      {!prefersReducedMotion && !disabled && (
        <span
          aria-hidden="true"
          className="pill-sheen-sweep pointer-events-none"
        />
      )}

      <span className={`relative z-10 w-full h-full ${contentClassName}`}>
        {children}
      </span>
    </motion.button>
  );
};

export default KineticOptionPill;
