import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Database, Sparkles, Layers, ShieldCheck, Zap, Code2, Film } from 'lucide-react';

const AboutPage = () => {
  const steps = [
    {
      step: '01',
      title: 'Natural Language Input',
      desc: 'The user provides freeform text describing their current emotions, stress, or psychological state.',
      icon: Code2,
    },
    {
      step: '02',
      title: 'NLP Emotion Classifier',
      desc: 'HuggingFace PyTorch models and Sentence Transformers analyze semantic intent across 12 distinct emotions with confidence scores.',
      icon: Cpu,
    },
    {
      step: '03',
      title: 'Vector Space Embedding',
      desc: 'Dense 384-dimensional sentence vectors (`all-MiniLM-L6-v2`) embed user feelings and movie corpus descriptions into a shared latent space.',
      icon: Layers,
    },
    {
      step: '04',
      title: 'Cosine Similarity & Mode Filter',
      desc: 'Calculates high-dimensional cosine distance and applies strategy algorithms (Match My Mood, Cheer Me Up, Inspire Me, etc.) to select Top K movies.',
      icon: Sparkles,
    },
  ];

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
      {/* Hero Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/10 border border-red-500/30 text-red-400 text-xs font-bold uppercase tracking-widest">
          <Film className="w-3.5 h-3.5" />
          <span>System Architecture & Engineering</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
          How <span className="text-gradient">MoodFlix AI</span> Works
        </h1>
        <p className="text-base text-zinc-400 leading-relaxed">
          Replacing static, outdated genre filters with deep neural semantic similarity and real-time emotion classification.
        </p>
      </div>

      {/* Pipeline Steps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="glass-panel p-6 rounded-3xl border border-zinc-800 relative space-y-4 shadow-xl hover:border-red-500/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-600 text-white flex items-center justify-center shadow-lg shadow-red-600/30">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-2xl font-black text-zinc-700">{item.step}</span>
              </div>
              <h3 className="text-lg font-extrabold text-white">{item.title}</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Tech Stack Matrix */}
      <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-zinc-800 space-y-8 shadow-2xl">
        <h2 className="text-2xl font-black text-white tracking-tight text-center">
          Production Architecture & Tech Stack
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Backend Stack */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-red-500 uppercase tracking-widest flex items-center gap-2">
              <Zap className="w-4 h-4" />
              <span>Backend & AI Engine</span>
            </h3>
            <ul className="space-y-3 text-xs text-zinc-300">
              <li className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex justify-between items-center">
                <span className="font-bold text-white">FastAPI (Python 3.12)</span>
                <span className="text-zinc-500">Asynchronous REST API framework</span>
              </li>
              <li className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex justify-between items-center">
                <span className="font-bold text-white">Sentence-Transformers & HuggingFace</span>
                <span className="text-zinc-500">Dense Semantic Vectors (`all-MiniLM-L6-v2`)</span>
              </li>
              <li className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex justify-between items-center">
                <span className="font-bold text-white">SQLAlchemy & SQLite</span>
                <span className="text-zinc-500">ORM data modeling & persistent storage</span>
              </li>
              <li className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex justify-between items-center">
                <span className="font-bold text-white">scikit-learn & Cosine Similarity</span>
                <span className="text-zinc-500">Vector distance computation</span>
              </li>
            </ul>
          </div>

          {/* Frontend Stack */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-rose-500 uppercase tracking-widest flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Frontend & User Interface</span>
            </h3>
            <ul className="space-y-3 text-xs text-zinc-300">
              <li className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex justify-between items-center">
                <span className="font-bold text-white">React 18 & Vite</span>
                <span className="text-zinc-500">High-performance SPA renderer</span>
              </li>
              <li className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex justify-between items-center">
                <span className="font-bold text-white">Tailwind CSS & Glassmorphism</span>
                <span className="text-zinc-500">Netflix dark mode theme & modern tokens</span>
              </li>
              <li className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex justify-between items-center">
                <span className="font-bold text-white">Framer Motion</span>
                <span className="text-zinc-500">Micro-animations & dynamic layout transitions</span>
              </li>
              <li className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex justify-between items-center">
                <span className="font-bold text-white">Lucide React & Axios</span>
                <span className="text-zinc-500">Lucide icons & HTTP client layer</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
