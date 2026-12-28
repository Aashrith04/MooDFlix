import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Sparkles, Layers, ShieldCheck, Zap, Code2 } from 'lucide-react';
import {
  ScrambleText,
  CrosshairReticles,
  Tilt3DCard,
  CYBER_EASE,
  MOTION_3D,
} from '../components/motion';

const STEPS = [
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
    desc: 'Dense 384-dimensional sentence vectors (all-MiniLM-L6-v2) embed user feelings and movie corpus descriptions into a shared latent space.',
    icon: Layers,
  },
  {
    step: '04',
    title: 'Cosine Similarity & Mode Filter',
    desc: 'Calculates high-dimensional cosine distance and applies strategy algorithms (Match My Mood, Cheer Me Up, Inspire Me, etc.) to select Top K movies.',
    icon: Sparkles,
  },
];

const BACKEND_STACK = [
  { name: 'FastAPI (Python 3.12)', role: 'Asynchronous REST API framework' },
  { name: 'Sentence-Transformers & HuggingFace', role: 'Dense Semantic Vectors (all-MiniLM-L6-v2)' },
  { name: 'SQLAlchemy & SQLite', role: 'ORM data modeling & persistent storage' },
  { name: 'scikit-learn & Cosine Similarity', role: 'Vector distance computation' },
];

const FRONTEND_STACK = [
  { name: 'React 19 & Vite', role: 'High-performance SPA renderer' },
  { name: 'Tailwind CSS', role: 'Dark editorial design tokens & hairlines' },
  { name: 'Framer Motion', role: '3D transforms, scroll choreography & transitions' },
  { name: 'Lucide React & Axios', role: 'System iconography & HTTP client layer' },
];

const AboutPage = () => {
  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
      {/* Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#86bece]">
          05 / System Architecture &amp; Engineering
        </div>
        <ScrambleText
          as="h1"
          text="How MooDFlix AI Works"
          className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.03em] text-[#eceff3] block"
        />
        <p className="text-base text-[#eceff3]/58 leading-relaxed">
          Replacing static genre filters with deep neural semantic alignment and real-time multilingual emotion classification.
        </p>
      </div>

      {/* 3D Tilt Pipeline Steps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 perspective-1200">
        {STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 26, rotateX: -18 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.52, delay: idx * 0.08, ease: CYBER_EASE }}
              className="flex"
            >
              <Tilt3DCard
                maxTilt={MOTION_3D.subtleMaxTilt + 1}
                reticleSize="xs"
                className="w-full"
                innerClassName="group glass-panel p-6 sm:p-7 space-y-5 hover:border-[#86bece]/50 transition-colors duration-300 h-full"
              >
                <div
                  style={{ transform: 'translateZ(26px)' }}
                  className="flex items-center justify-between"
                >
                  <div className="w-10 h-10 border border-[#eceff3]/15 group-hover:border-[#86bece] text-[#86bece] flex items-center justify-center transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xl font-medium text-[#eceff3]/25 group-hover:text-[#86bece] transition-colors">
                    {item.step}
                  </span>
                </div>
                <h3
                  style={{ transform: 'translateZ(22px)' }}
                  className="font-display text-lg font-bold text-[#eceff3] leading-snug"
                >
                  {item.title}
                </h3>
                <p
                  style={{ transform: 'translateZ(14px)' }}
                  className="text-xs text-[#eceff3]/58 leading-relaxed"
                >
                  {item.desc}
                </p>
              </Tilt3DCard>
            </motion.div>
          );
        })}
      </div>

      {/* Tech Stack Matrix */}
      <motion.div
        initial={{ opacity: 0, y: 24, rotateX: -6 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.55, ease: CYBER_EASE }}
        style={{ transformPerspective: 1200 }}
        className="rim-light-frame relative glass-panel p-6 sm:p-10 space-y-8"
      >
        <CrosshairReticles active />

        <div className="text-center space-y-2 border-b border-[#eceff3]/10 pb-6">
          <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#86bece]">
            Stack Matrix
          </div>
          <ScrambleText
            as="h2"
            text="Production Architecture"
            className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#eceff3]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#86bece] flex items-center gap-2">
              <Zap className="w-3.5 h-3.5" />
              <span>01 / Backend &amp; AI Engine</span>
            </h3>
            <ul className="divide-y divide-[#eceff3]/10 border-t border-b border-[#eceff3]/10">
              {BACKEND_STACK.map((row) => (
                <motion.li
                  key={row.name}
                  whileHover={{ x: 5, transition: { duration: 0.2, ease: CYBER_EASE } }}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 transition-colors hover:bg-[#86bece]/[0.04] px-2 -mx-2"
                >
                  <span className="font-display text-sm font-bold text-[#eceff3]">{row.name}</span>
                  <span className="font-mono text-[10px] text-[#eceff3]/50">{row.role}</span>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#86bece] flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>02 / Frontend &amp; Motion</span>
            </h3>
            <ul className="divide-y divide-[#eceff3]/10 border-t border-b border-[#eceff3]/10">
              {FRONTEND_STACK.map((row) => (
                <motion.li
                  key={row.name}
                  whileHover={{ x: 5, transition: { duration: 0.2, ease: CYBER_EASE } }}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 transition-colors hover:bg-[#86bece]/[0.04] px-2 -mx-2"
                >
                  <span className="font-display text-sm font-bold text-[#eceff3]">{row.name}</span>
                  <span className="font-mono text-[10px] text-[#eceff3]/50">{row.role}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AboutPage;
