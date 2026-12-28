import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, ArrowRight, Plus, History } from 'lucide-react';
import { getMoodHistory, getFavorites, getWatched } from '../services/api';
import {
  ScrambleText,
  CrosshairReticles,
  Tilt3DCard,
  MagneticButton,
  KineticOptionPill,
  CYBER_EASE,
  MOTION_3D,
} from '../components/motion';

const MoodHistoryPage = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [watchedCount, setWatchedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [histRes, favRes, watchedRes] = await Promise.all([
          getMoodHistory(),
          getFavorites(),
          getWatched(),
        ]);
        setHistory(histRes);
        if (histRes?.[0]?.id !== undefined) {
          setExpandedId(histRes[0].id);
        }
        setFavoritesCount(favRes.length);
        setWatchedCount(watchedRes.length);
      } catch (err) {
        console.error('Error fetching analytics data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const emotionCounts = history.reduce((acc, curr) => {
    acc[curr.detected_emotion] = (acc[curr.detected_emotion] || 0) + 1;
    return acc;
  }, {});

  const modeCounts = history.reduce((acc, curr) => {
    acc[curr.recommendation_mode] = (acc[curr.recommendation_mode] || 0) + 1;
    return acc;
  }, {});

  const sortedEmotions = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1]);
  const sortedModes = Object.entries(modeCounts).sort((a, b) => b[1] - a[1]);
  const latestEntry = history[0];

  const kpis = [
    { index: '01', label: 'Total AI Scans', value: String(history.length).padStart(2, '0') },
    { index: '02', label: 'Latest Mood', value: latestEntry?.detected_emotion || 'N/A' },
    { index: '03', label: 'Saved Favorites', value: String(favoritesCount).padStart(2, '0') },
    { index: '04', label: 'Watched Movies', value: String(watchedCount).padStart(2, '0') },
  ];

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      {/* Header */}
      <div className="border-b border-[#eceff3]/12 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#86bece]">
            04 / Emotional Telemetry
          </div>
          <ScrambleText
            as="h1"
            text="Mood Analytics & History"
            className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#eceff3]"
          />
          <p className="text-sm text-[#eceff3]/55">
            Longitudinal insights into your emotional cinema patterns and past inference runs.
          </p>
        </div>

        <div className="font-mono text-[10px] uppercase tracking-[0.2em] px-3.5 py-2 border border-[#86bece]/40 bg-[#0b0d12] text-[#86bece] shrink-0">
          {history.length} Runs Logged
        </div>
      </div>

      {/* 3D Tilt KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 perspective-1000">
        {kpis.map((item, idx) => (
          <motion.div
            key={item.index}
            initial={{ opacity: 0, y: 20, rotateX: -20 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.48, delay: idx * 0.06, ease: CYBER_EASE }}
          >
            <Tilt3DCard
              maxTilt={MOTION_3D.subtleMaxTilt}
              reticleSize="xs"
              innerClassName="glass-panel p-6 space-y-3 h-full"
            >
              <div
                style={{ transform: 'translateZ(18px)' }}
                className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#86bece]"
              >
                {item.index} / {item.label}
              </div>
              <div
                style={{ transform: 'translateZ(26px)' }}
                className="font-display text-3xl font-bold text-[#eceff3] tracking-tight truncate"
              >
                {item.value}
              </div>
            </Tilt3DCard>
          </motion.div>
        ))}
      </div>

      {/* Distribution Widgets with Glowing #86bece Tip Flares */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 perspective-1000">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: CYBER_EASE }}
        >
          <Tilt3DCard
            maxTilt={MOTION_3D.subtleMaxTilt}
            reticleSize="xs"
            innerClassName="glass-panel p-6 sm:p-8 space-y-5 h-full"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#86bece]">
              Distribution · Detected Emotions
            </div>

            {sortedEmotions.length === 0 ? (
              <p className="text-xs text-[#eceff3]/45">No mood scans recorded yet.</p>
            ) : (
              <div style={{ transform: 'translateZ(18px)' }} className="space-y-4 pt-1">
                {sortedEmotions.slice(0, 5).map(([emotion, count]) => {
                  const pct = Math.round((count / history.length) * 100);
                  return (
                    <div key={emotion} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-display font-medium text-[#eceff3]">{emotion}</span>
                        <span className="font-mono text-[10px] text-[#eceff3]/55">
                          {count} · {pct}%
                        </span>
                      </div>
                      <div className="w-full h-[3px] bg-[#eceff3]/10 overflow-visible relative">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.72, ease: CYBER_EASE }}
                          className="relative h-full bg-gradient-to-r from-[#86bece]/55 to-[#86bece]"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2 h-2 rounded-full bg-[#eceff3] shadow-[0_0_12px_#86bece,0_0_20px_rgba(134,190,206,0.9)]"
                          />
                        </motion.div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Tilt3DCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.08, ease: CYBER_EASE }}
        >
          <Tilt3DCard
            maxTilt={MOTION_3D.subtleMaxTilt}
            reticleSize="xs"
            innerClassName="glass-panel p-6 sm:p-8 space-y-5 h-full"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#86bece]">
              Usage · Strategy Modes
            </div>

            {sortedModes.length === 0 ? (
              <p className="text-xs text-[#eceff3]/45">No strategy usage recorded yet.</p>
            ) : (
              <div style={{ transform: 'translateZ(18px)' }} className="space-y-4 pt-1">
                {sortedModes.map(([mode, count]) => {
                  const pct = Math.round((count / history.length) * 100);
                  return (
                    <div key={mode} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-display font-medium text-[#eceff3]">{mode}</span>
                        <span className="font-mono text-[10px] text-[#eceff3]/55">
                          {count} · {pct}%
                        </span>
                      </div>
                      <div className="w-full h-[3px] bg-[#eceff3]/10 overflow-visible relative">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.72, ease: CYBER_EASE }}
                          className="relative h-full bg-gradient-to-r from-[#f0f0eb]/50 to-[#f0f0eb]"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2 h-2 rounded-full bg-[#86bece] shadow-[0_0_12px_rgba(134,190,206,0.95)]"
                          />
                        </motion.div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Tilt3DCard>
        </motion.div>
      </div>

      {/* Vertical #86bece Rail Timeline with 3D Tilt Accordion Rows */}
      <div className="space-y-6">
        <div className="flex items-end justify-between border-b border-[#eceff3]/12 pb-3">
          <ScrambleText
            as="h2"
            text="Inference Timeline"
            className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#eceff3]"
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#eceff3]/45">
            Select row to expand
          </span>
        </div>

        {loading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, idx) => (
              <div key={idx} className="h-24 border border-[#eceff3]/10 skeleton-pulse" />
            ))}
          </div>
        )}

        {!loading && history.length === 0 && (
          <div className="relative glass-panel p-12 text-center space-y-3 max-w-md mx-auto">
            <CrosshairReticles />
            <History className="w-10 h-10 text-[#86bece]/60 mx-auto" />
            <h3 className="font-display text-lg font-bold text-[#eceff3]">
              No Timeline Entries Yet
            </h3>
            <p className="text-xs text-[#eceff3]/55">
              Generate your first recommendation on Discover to populate your emotional timeline.
            </p>
          </div>
        )}

        {!loading && history.length > 0 && (
          <div className="relative pl-7 sm:pl-10">
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-gradient-to-b from-[#86bece] via-[#86bece]/45 to-[#eceff3]/10" />

            <div className="space-y-4 perspective-1200">
              {history.map((entry, idx) => {
                const isExpanded = expandedId === entry.id;
                const isLatest = idx === 0;
                const formattedDate = new Date(entry.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });
                const falloffOpacity = isExpanded
                  ? 1
                  : Math.max(0.56, 1 - idx * 0.065);

                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -16, rotateX: -8 }}
                    whileInView={{ opacity: falloffOpacity, x: 0, rotateX: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.25), ease: CYBER_EASE }}
                    whileHover={{ opacity: 1 }}
                    className="relative group"
                  >
                    <span
                      className={`absolute -left-[25px] sm:-left-[37px] top-6 w-3 h-3 rounded-full border transition-all duration-300 z-10 ${
                        isLatest || isExpanded
                          ? 'bg-[#86bece] border-[#86bece] shadow-glow-cyan-sm scale-110'
                          : 'bg-[#060709] border-[#eceff3]/35 group-hover:border-[#86bece]'
                      }`}
                    />

                    <Tilt3DCard
                      maxTilt={MOTION_3D.subtleMaxTilt - 1}
                      reticleSize="xs"
                      glare={false}
                      innerClassName={`border bg-[#0b0d12]/84 transition-colors duration-300 ${
                        isExpanded
                          ? 'border-[#86bece]/50 shadow-[0_14px_34px_rgba(0,0,0,0.5)]'
                          : 'border-[#eceff3]/12 hover:border-[#eceff3]/28'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                        aria-expanded={isExpanded}
                        className="w-full p-5 sm:p-6 flex items-start sm:items-center justify-between gap-4 text-left"
                      >
                        <div className="space-y-2 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em]">
                            <span className="text-[#86bece]">
                              {String(history.length - idx).padStart(2, '0')}
                            </span>
                            <span className="text-[#eceff3]/45 flex items-center gap-1.5">
                              <Calendar className="w-3 h-3" />
                              {formattedDate}
                            </span>
                            <span className="px-2 py-0.5 border border-[#86bece]/40 text-[#86bece]">
                              {entry.detected_emotion} · {Math.round((entry.confidence || 0.88) * 100)}%
                            </span>
                            <span className="text-[#eceff3]/55">
                              {entry.recommendation_mode}
                            </span>
                          </div>
                          <p className="font-display text-base sm:text-lg font-bold text-[#eceff3] leading-snug">
                            &ldquo;{entry.text_input}&rdquo;
                          </p>
                        </div>

                        {/* 3D Rotating Circular '+' Toggle */}
                        <motion.span
                          animate={{
                            rotateZ: isExpanded ? 45 : 0,
                            rotateY: isExpanded ? 180 : 0,
                          }}
                          transition={{ duration: 0.36, ease: CYBER_EASE }}
                          style={{ transformStyle: 'preserve-3d' }}
                          className={`w-9 h-9 rounded-full border shrink-0 flex items-center justify-center transition-colors duration-300 ${
                            isExpanded
                              ? 'border-[#86bece] bg-[#86bece] text-[#060709]'
                              : 'border-[#eceff3]/20 text-[#eceff3]/70 group-hover:border-[#86bece] group-hover:text-[#86bece]'
                          }`}
                        >
                          <Plus className="w-4 h-4" />
                        </motion.span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            key="accordion-body"
                            initial={{ opacity: 0, rotateX: -8 }}
                            animate={{ opacity: 1, rotateX: 0 }}
                            exit={{ opacity: 0, rotateX: -8 }}
                            transition={{ duration: 0.25, ease: CYBER_EASE }}
                            style={{ transformOrigin: 'top center' }}
                            className="border-t border-[#eceff3]/10 px-5 sm:px-6 pb-6 pt-4 space-y-4"
                          >
                            {entry.recommended_movies && entry.recommended_movies.length > 0 && (
                              <div className="space-y-2.5">
                                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#eceff3]/45 block">
                                  Generated Titles
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {entry.recommended_movies.map((m) => (
                                    <KineticOptionPill
                                      key={m.id}
                                      onClick={() =>
                                        navigate('/recommendations', {
                                          state: {
                                            text: entry.text_input,
                                            mode: entry.recommendation_mode,
                                          },
                                        })
                                      }
                                      className="px-3 py-1.5 bg-[#060709] border border-[#eceff3]/12 hover:border-[#86bece]/50 font-mono text-[11px] text-[#eceff3]/80"
                                    >
                                      {m.title} ({m.language_name || 'English'})
                                    </KineticOptionPill>
                                  ))}
                                </div>
                              </div>
                            )}

                            <MagneticButton className="rounded-full" strength={4}>
                              <button
                                type="button"
                                onClick={() =>
                                  navigate('/recommendations', {
                                    state: {
                                      text: entry.text_input,
                                      mode: entry.recommendation_mode,
                                    },
                                  })
                                }
                                className="cyber-pill-cta inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-medium"
                              >
                                <span>Re-run recommendations</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </MagneticButton>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </Tilt3DCard>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MoodHistoryPage;
