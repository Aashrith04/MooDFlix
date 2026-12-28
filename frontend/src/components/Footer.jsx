import React from 'react';
import { Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="relative bg-[#060709] border-t border-[#eceff3]/12 text-[#eceff3]/55 py-14 px-4 sm:px-6 lg:px-8 mt-24">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
        <div className="space-y-4 md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 border border-[#eceff3]/20 flex items-center justify-center">
              <span className="w-1.5 h-1.5 bg-[#86bece] rotate-45" />
            </span>
            <span className="font-display text-lg font-bold text-[#eceff3] tracking-tight">
              MooDFlix <span className="font-mono text-xs text-[#86bece] tracking-[0.18em]">AI</span>
            </span>
          </div>
          <p className="text-sm text-[#eceff3]/55 leading-relaxed max-w-md">
            Natural Language Processing and Sentence-Transformer vector intelligence translating human emotion into multilingual cinema recommendations.
          </p>
        </div>

        <div>
          <h4 className="font-mono text-[10px] font-medium text-[#86bece] uppercase tracking-[0.22em] mb-4">
            01 / Tech Stack
          </h4>
          <ul className="space-y-2.5 text-xs text-[#eceff3]/65">
            <li className="flex items-center gap-2"><span className="w-1 h-1 bg-[#86bece]/70" /> FastAPI & PyTorch</li>
            <li className="flex items-center gap-2"><span className="w-1 h-1 bg-[#86bece]/70" /> Hugging Face Transformers</li>
            <li className="flex items-center gap-2"><span className="w-1 h-1 bg-[#86bece]/70" /> Sentence-Transformers</li>
            <li className="flex items-center gap-2"><span className="w-1 h-1 bg-[#86bece]/70" /> React, Framer Motion & Tailwind</li>
          </ul>
        </div>

        <div>
          <h4 className="font-mono text-[10px] font-medium text-[#86bece] uppercase tracking-[0.22em] mb-4">
            02 / Strategy Modes
          </h4>
          <ul className="space-y-2.5 text-xs text-[#eceff3]/65">
            <li>Match My Mood</li>
            <li>Cheer Me Up</li>
            <li>Inspire Me</li>
            <li>Make Me Laugh</li>
            <li>Surprise Me</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-[#eceff3]/10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#eceff3]/40 gap-4 font-mono">
        <p>© {new Date().getFullYear()} MOODFLIX AI · MULTILINGUAL CINEMA ENGINE</p>
        <div className="flex items-center gap-1.5">
          <span>BUILT WITH</span>
          <Heart className="w-3.5 h-3.5 text-[#E50914] fill-[#E50914]" />
          <span>FOR AI & CINEMA</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
