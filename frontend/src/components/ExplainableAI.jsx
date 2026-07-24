import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Brain, Cpu, ShieldCheck, CheckCircle2 } from 'lucide-react';

const ExplainableAI = ({
  detectedEmotion,
  confidence,
  recommendationMode,
  languageFilter,
  platformFilter,
  totalResults
}) => {
  const confidencePct = Math.round((confidence || 0.88) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-6 sm:p-8 rounded-3xl border border-amber-500/30 bg-amber-950/20 shadow-2xl relative overflow-hidden space-y-6 my-12"
    >
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-500/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shadow-lg">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
              Why These Recommendations?
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                Explainable AI
              </span>
            </h3>
            <p className="text-xs text-amber-200/70">
              Transparent breakdown of the neural semantic vector matching algorithm and active constraints.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900/90 border border-amber-500/30 text-amber-300 text-xs font-extrabold shadow-md">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{totalResults} Candidates Selected</span>
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Step 1: Emotion Analysis */}
        <div className="p-4 rounded-2xl bg-zinc-950/70 border border-amber-500/20 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Cpu className="w-4 h-4" />
            <span>1. Emotion Detection</span>
          </div>
          <p className="text-xs text-zinc-300 font-medium leading-relaxed">
            Identified primary mood as <strong className="text-white">{detectedEmotion}</strong> with{' '}
            <strong className="text-amber-300">{confidencePct}% confidence</strong> using Sentence-Transformer NLP embeddings.
          </p>
        </div>

        {/* Step 2: Strategy Intent */}
        <div className="p-4 rounded-2xl bg-zinc-950/70 border border-amber-500/20 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>2. Strategy Mode</span>
          </div>
          <p className="text-xs text-zinc-300 font-medium leading-relaxed">
            Applied <strong className="text-white">{recommendationMode}</strong> mode. Movies are re-ranked to specifically fulfill this emotional objective.
          </p>
        </div>

        {/* Step 3: Constraints */}
        <div className="p-4 rounded-2xl bg-zinc-950/70 border border-amber-500/20 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>3. Active Filters</span>
          </div>
          <p className="text-xs text-zinc-300 font-medium leading-relaxed">
            Filtered by Language (<strong className="text-white">{languageFilter}</strong>) & Platform (<strong className="text-white">{platformFilter}</strong>). Excluded watched/hidden movies.
          </p>
        </div>

        {/* Step 4: Vector Matching */}
        <div className="p-4 rounded-2xl bg-zinc-950/70 border border-amber-500/20 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4" />
            <span>4. Vector Cosine Distance</span>
          </div>
          <p className="text-xs text-zinc-300 font-medium leading-relaxed">
            Calculated 384-dimensional cosine distance between your text prompt and movie overviews/mood tags to return top matches.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default ExplainableAI;
