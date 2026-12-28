import React from 'react';

/**
 * Architectural '+' corner crosshair reticles rendered on hairline frames.
 */
const CrosshairReticles = ({ className = '', size = 'sm', active = false }) => {
  const dim = size === 'xs' ? 'w-2 h-2' : 'w-2.5 h-2.5';
  const offset = size === 'xs' ? '-top-1 -left-1' : '-top-[5px] -left-[5px]';
  const offsetTR = size === 'xs' ? '-top-1 -right-1' : '-top-[5px] -right-[5px]';
  const offsetBL = size === 'xs' ? '-bottom-1 -left-1' : '-bottom-[5px] -left-[5px]';
  const offsetBR = size === 'xs' ? '-bottom-1 -right-1' : '-bottom-[5px] -right-[5px]';
  const color = active ? 'text-[#86bece]' : 'text-[#eceff3]/35';

  const mark = (pos) => (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute ${pos} ${dim} ${color} transition-colors duration-300 flex items-center justify-center z-10 ${className}`}
    >
      <svg viewBox="0 0 10 10" className="w-full h-full" fill="none">
        <path d="M5 0.5V9.5M0.5 5H9.5" stroke="currentColor" strokeWidth="1" />
      </svg>
    </span>
  );

  return (
    <>
      {mark(offset)}
      {mark(offsetTR)}
      {mark(offsetBL)}
      {mark(offsetBR)}
    </>
  );
};

export default CrosshairReticles;
