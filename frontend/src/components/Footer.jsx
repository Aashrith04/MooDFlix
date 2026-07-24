import React from 'react';
import { Film, Heart, Sparkles, Code2 } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-900 text-zinc-400 py-12 px-4 sm:px-6 lg:px-8 mt-24">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div className="space-y-4 md:col-span-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-black text-white tracking-wider">MOODFLIX <span className="text-red-500">AI</span></span>
          </div>
          <p className="text-sm text-zinc-400 leading-relaxed max-w-md">
            MoodFlix AI harnesses Natural Language Processing and Sentence Transformers semantic vector search to understand your exact emotional state and recommend the perfect cinema tailored to your soul.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Tech Stack</h4>
          <ul className="space-y-2 text-xs">
            <li className="flex items-center gap-2"><Sparkles className="w-3 h-3 text-red-500"/> FastAPI & PyTorch</li>
            <li className="flex items-center gap-2"><Sparkles className="w-3 h-3 text-red-500"/> Hugging Face Transformers</li>
            <li className="flex items-center gap-2"><Sparkles className="w-3 h-3 text-red-500"/> Sentence-Transformers</li>
            <li className="flex items-center gap-2"><Sparkles className="w-3 h-3 text-red-500"/> React & Tailwind CSS</li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Recommendation Modes</h4>
          <ul className="space-y-2 text-xs">
            <li>• Match My Mood</li>
            <li>• Cheer Me Up</li>
            <li>• Inspire Me</li>
            <li>• Make Me Laugh</li>
            <li>• Surprise Me</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-zinc-900 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-4">
        <p>© {new Date().getFullYear()} MoodFlix AI. Portfolio-Grade Intelligent Movie Recommender.</p>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 inline mx-0.5" /> for AI & Cinema Lovers
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
