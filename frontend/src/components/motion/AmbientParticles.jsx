import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const MAX_PARTICLES = 68;

/**
 * Lightweight Canvas star/particle field capped at <=70 particles and DPR <= 2.
 * Automatically freezes into a static subtle field under prefers-reduced-motion.
 */
const AmbientParticles = ({ className = '' }) => {
  const canvasRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId;
    let width = 0;
    let height = 0;
    let particles = [];

    const init = () => {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(MAX_PARTICLES, Math.max(28, Math.floor((width * height) / 22000)));
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.06 - Math.random() * 0.14,
        r: 0.7 + Math.random() * 1.4,
        alpha: 0.18 + Math.random() * 0.45,
        isCyan: idx % 5 === 0,
      }));
    };

    const drawFrame = (advance) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (advance) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
          if (p.y < -8) p.y = height + 8;
          if (p.y > height + 8) p.y = -8;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.isCyan
          ? `rgba(134, 190, 206, ${p.alpha})`
          : `rgba(236, 239, 243, ${p.alpha * 0.75})`;
        ctx.fill();
      }

      // Faint constellation links between close ice-cyan or nearby stars
      ctx.lineWidth = 0.6;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 130 * 130) {
            const fade = (1 - Math.sqrt(distSq) / 130) * 0.09;
            ctx.strokeStyle =
              a.isCyan || b.isCyan
                ? `rgba(134, 190, 206, ${fade * 1.4})`
                : `rgba(236, 239, 243, ${fade})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
    };

    init();
    drawFrame(false);

    const handleResize = () => {
      init();
      drawFrame(false);
    };

    window.addEventListener('resize', handleResize);

    if (!prefersReducedMotion) {
      const animate = () => {
        drawFrame(true);
        rafId = requestAnimationFrame(animate);
      };
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};

export default AmbientParticles;
