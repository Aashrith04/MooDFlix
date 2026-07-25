import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Brain, Cpu, ShieldCheck, CheckCircle2, Target } from 'lucide-react';

const ExplainableAI = ({
  detectedEmotion,
  confidence,
  recommendationMode,
  languageFilter,
  platformFilter,
  totalResults,
  detectedIntent,
  detectedGenres,
}) => {
  const confidencePct = Math.round((confidence || 0.88) * 100);
  const genresLabel = Array.isArray(detectedGenres) && detectedGenres.length
    ? detectedGenres.slice(0, 3).join(', ')
    : 'Adaptive mix';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-6 sm:p-8 rounded-3xl border border-amber-500/30 bg-amber-950/20 shadow-2xl relative overflow-hidden space-y-6 my-12"
    >
      <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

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
              Curated catalog + hybrid OTT ranking (intent, genre, language, quality) — not embedding similarity search.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900/90 border border-amber-500/30 text-amber-300 text-xs font-extrabold shadow-md">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{totalResults} Candidates Selected</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-zinc-950/70 border border-amber-500/20 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Target className="w-4 h-4" />
            <span>1. Intent Detection</span>
          </div>
          <p className="text-xs text-zinc-300 font-medium leading-relaxed">
            Detected intent <strong className="text-white">{detectedIntent || 'General'}</strong> with genre focus{' '}
            <strong className="text-amber-300">{genresLabel}</strong> using hybrid keyword + semantic NLP.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/70 border border-amber-500/20 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Cpu className="w-4 h-4" />
            <span>2. Emotion Detection</span>
          </div>
          <p className="text-xs text-zinc-300 font-medium leading-relaxed">
            Identified mood as <strong className="text-white">{detectedEmotion}</strong> with{' '}
            <strong className="text-amber-300">{confidencePct}% confidence</strong> via Sentence-Transformer embeddings.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/70 border border-amber-500/20 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>3. Strategy Mode</span>
          </div>
          <p className="text-xs text-zinc-300 font-medium leading-relaxed">
            Applied <strong className="text-white">{recommendationMode}</strong>. Candidates are re-ranked for this objective with diversity sampling.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/70 border border-amber-500/20 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>4. Active Filters</span>
          </div>
          <p className="text-xs text-zinc-300 font-medium leading-relaxed">
            Language (<strong className="text-white">{languageFilter}</strong>) & Platform (
            <strong className="text-white">{platformFilter}</strong>). Excluded watched, hidden, and recently recommended titles.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/70 border border-amber-500/20 space-y-2 sm:col-span-2 lg:col-span-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4" />
            <span>5. Ranking & Diversity</span>
          </div>
          <p className="text-xs text-zinc-300 font-medium leading-relaxed">
            Quality-weighted ranking (rating, vote count, intent, genre, language) — not embedding similarity search.
            Top titles are diversity-sampled so each refresh feels fresh.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default ExplainableAI;
