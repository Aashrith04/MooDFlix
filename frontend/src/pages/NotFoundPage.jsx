import React from 'react';
import { Link } from 'react-router-dom';
import { Film, Home, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen pt-24 pb-16 flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-lg space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-red-600/20 border border-red-500/30 text-red-500 flex items-center justify-center mx-auto shadow-2xl">
          <Film className="w-10 h-10" />
        </div>

        <h1 className="text-8xl font-black tracking-tight text-white">404</h1>
        <h2 className="text-2xl font-extrabold text-zinc-200">Lost in Cinematic Hyperspace</h2>
        <p className="text-xs text-zinc-400 leading-relaxed">
          The page or movie recommendation stream you are searching for does not exist or has drifted away into parallel dimensions.
        </p>

        <div className="pt-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-extrabold shadow-xl shadow-red-600/40 transition-all transform hover:-translate-y-0.5"
          >
            <Home className="w-4 h-4" />
            <span>Return to Safety (Home)</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
