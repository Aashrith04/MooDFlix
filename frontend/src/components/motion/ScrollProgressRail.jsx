import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Desktop-only fixed right-edge vertical progress rail with #86bece fill line,
 * numbered ticks (01..0N), and a rotated vertical label tracking active section.
 */
const ScrollProgressRail = ({ sections = [] }) => {
  const [activeId, setActiveId] = useState(sections[0]?.id || '');
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (!sections.length) return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean);

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-28% 0px -38% 0px',
        threshold: [0.05, 0.2, 0.4, 0.65],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  if (!sections.length) return null;

  const activeSection = sections.find((s) => s.id === activeId) || sections[0];

  const handleJump = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside
      aria-label="Section scroll progress"
      className="hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-5 pointer-events-auto select-none"
    >
      {/* Rotated Active Label */}
      <div
        className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#86bece] whitespace-nowrap"
        style={{ writingMode: 'vertical-rl' }}
      >
        {activeSection.index} / {activeSection.label}
      </div>

      {/* Vertical Progress Track + Numbered Ticks */}
      <div className="relative flex flex-col items-center gap-4 py-1">
        {/* Background hairline */}
        <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-[#eceff3]/15" />

        {/* Dynamic ice-cyan fill line */}
        <motion.div
          style={{ scaleY }}
          className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[1.5px] bg-[#86bece] origin-top shadow-glow-cyan-sm"
        />

        {sections.map((section) => {
          const isActive = section.id === activeId;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => handleJump(section.id)}
              title={`Jump to ${section.label}`}
              aria-label={`Jump to section ${section.index} ${section.label}`}
              className="group relative z-10 flex items-center justify-center w-6 h-6 focus:outline-none"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? 'bg-[#86bece] scale-150 shadow-glow-cyan-sm'
                    : 'bg-[#eceff3]/30 group-hover:bg-[#eceff3]'
                }`}
              />
              <span
                className={`pointer-events-none absolute right-7 font-mono text-[9px] tracking-[0.18em] transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? 'opacity-100 text-[#86bece] translate-x-0'
                    : 'opacity-0 text-[#eceff3]/55 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                }`}
              >
                {section.index}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default ScrollProgressRail;
