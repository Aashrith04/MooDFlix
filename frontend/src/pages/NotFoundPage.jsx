import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import CrosshairReticles from '../components/motion/CrosshairReticles';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen pt-28 pb-16 flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 editorial-grid-bg opacity-40 pointer-events-none" />
      <div className="relative z-10 max-w-lg w-full border border-[#eceff3]/12 bg-[#0b0d12]/80 p-10 sm:p-12 space-y-6">
        <CrosshairReticles active />
        <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#86bece]">
          ERR · 404 — SIGNAL LOST
        </div>
        <h1 className="font-display text-7xl sm:text-8xl font-bold tracking-[-0.05em] text-stroke-ink leading-none">
          404
        </h1>
        <h2 className="font-display text-2xl font-bold text-[#eceff3]">
          Lost in Cinematic Hyperspace
        </h2>
        <p className="text-sm text-[#eceff3]/55 leading-relaxed">
          The route or cinema stream you requested does not exist or has drifted out of vector range.
        </p>

        <div className="pt-2">
          <Link
            to="/"
            className="cyber-pill-cta inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-medium tracking-wide"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Discover</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
