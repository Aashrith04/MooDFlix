import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  History, Sparkles, Calendar, ArrowRight, Heart, BarChart3,
  PieChart, Eye, Globe, Tv, Layers
} from 'lucide-react';
import { getMoodHistory, getFavorites, getWatched } from '../services/api';

const MoodHistoryPage = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [watchedCount, setWatchedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [histRes, favRes, watchedRes] = await Promise.all([
          getMoodHistory(),
          getFavorites(),
          getWatched()
        ]);
        setHistory(histRes);
        setFavoritesCount(favRes.length);
        setWatchedCount(watchedRes.length);
      } catch (err) {
        console.error("Error fetching analytics data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Compute Analytics Stats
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
  const topEmotion = sortedEmotions[0]?.[0] || 'Neutral';
  const latestEntry = history[0];

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Dashboard Title Header */}
      <div className="border-b border-zinc-800 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-red-500" />
            <span>Personal AI Analytics & Mood Dashboard</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Visual insights into your emotional cinema trends, viewing preferences, and timeline history.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-bold text-zinc-300">
          <Sparkles className="w-4 h-4 text-red-500" />
          <span>{history.length} Analysis Runs Logged</span>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Scans */}
        <div className="glass-panel p-5 rounded-2xl border border-zinc-800 flex items-center gap-4 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-red-600/20 text-red-500 border border-red-500/30 flex items-center justify-center shrink-0">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{history.length}</div>
            <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Total AI Scans</div>
          </div>
        </div>

        {/* Card 2: Current Mood */}
        <div className="glass-panel p-5 rounded-2xl border border-zinc-800 flex items-center gap-4 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="text-lg font-black text-white line-clamp-1">{latestEntry?.detected_emotion || 'N/A'}</div>
            <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Latest Mood</div>
          </div>
        </div>

        {/* Card 3: Saved Favorites */}
        <div className="glass-panel p-5 rounded-2xl border border-zinc-800 flex items-center gap-4 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-rose-600/20 text-rose-500 border border-rose-500/30 flex items-center justify-center shrink-0">
            <Heart className="w-6 h-6 fill-rose-500" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{favoritesCount}</div>
            <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Saved Favorites</div>
          </div>
        </div>

        {/* Card 4: Watched Movies */}
        <div className="glass-panel p-5 rounded-2xl border border-zinc-800 flex items-center gap-4 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{watchedCount}</div>
            <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Watched Movies</div>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Emotion Distribution Widget */}
        <div className="glass-panel p-6 rounded-3xl border border-zinc-800 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <PieChart className="w-4 h-4 text-red-500" />
            <span>Top Detected Emotions Distribution</span>
          </h3>

          {sortedEmotions.length === 0 ? (
            <p className="text-xs text-zinc-500">No mood scans recorded yet.</p>
          ) : (
            <div className="space-y-3 pt-2">
              {sortedEmotions.slice(0, 5).map(([emotion, count]) => {
                const pct = Math.round((count / history.length) * 100);
                return (
                  <div key={emotion} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-zinc-300">
                      <span>{emotion}</span>
                      <span className="text-zinc-500">{count} times ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-950 overflow-hidden border border-zinc-800">
                      <div
                        className="h-full bg-gradient-to-r from-red-600 to-rose-500 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Strategy Mode Usage Widget */}
        <div className="glass-panel p-6 rounded-3xl border border-zinc-800 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-400" />
            <span>Recommendation Strategy Modes Used</span>
          </h3>

          {sortedModes.length === 0 ? (
            <p className="text-xs text-zinc-500">No strategy usage recorded yet.</p>
          ) : (
            <div className="space-y-3 pt-2">
              {sortedModes.map(([mode, count]) => {
                const pct = Math.round((count / history.length) * 100);
                return (
                  <div key={mode} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-zinc-300">
                      <span>{mode}</span>
                      <span className="text-zinc-500">{count} times ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-950 overflow-hidden border border-zinc-800">
                      <div
                        className="h-full bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Timeline Activity Log */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
          <History className="w-5 h-5 text-red-500" />
          <span>Interactive Timeline Log</span>
        </h2>

        {loading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, idx) => (
              <div key={idx} className="h-28 rounded-2xl skeleton-pulse bg-zinc-900/60 border border-zinc-800" />
            ))}
          </div>
        )}

        {!loading && history.length === 0 && (
          <div className="glass-panel p-12 rounded-3xl text-center space-y-3 max-w-md mx-auto border border-zinc-800">
            <History className="w-12 h-12 text-zinc-600 mx-auto" />
            <h3 className="text-lg font-bold text-white">No Timeline Entries Yet</h3>
            <p className="text-xs text-zinc-400">
              Generate your first recommendation on the Home page to populate your timeline!
            </p>
          </div>
        )}

        {!loading && history.length > 0 && (
          <div className="relative border-l-2 border-zinc-800/80 ml-4 pl-6 space-y-8">
            {history.map((entry, idx) => {
              const formattedDate = new Date(entry.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="relative group"
                >
                  {/* Dot */}
                  <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-red-600 border-4 border-zinc-950 shadow-md shadow-red-600/50 group-hover:scale-125 transition-transform" />

                  {/* Card Content */}
                  <div className="glass-panel p-6 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-all space-y-4 shadow-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800/60 pb-3">
                      <span className="text-xs text-zinc-500 font-semibold flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                        {formattedDate}
                      </span>

                      <div className="flex items-center gap-2">
                        <span className="px-3 py-0.5 rounded-full bg-red-950/80 border border-red-500/40 text-red-300 text-xs font-bold uppercase">
                          {entry.detected_emotion} ({Math.round((entry.confidence || 0.88) * 100)}%)
                        </span>
                        <span className="px-3 py-0.5 rounded-full bg-zinc-800 text-zinc-300 text-xs font-semibold">
                          Mode: {entry.recommendation_mode}
                        </span>
                      </div>
                    </div>

                    <p className="text-base font-bold text-white italic">
                      "{entry.text_input}"
                    </p>

                    {/* Movie chips */}
                    {entry.recommended_movies && entry.recommended_movies.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                          Recommended Movies Generated:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {entry.recommended_movies.map((m) => (
                            <span
                              key={m.id}
                              className="px-3 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 font-medium"
                            >
                              🎬 {m.title} ({m.language_name || 'English'})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-2">
                      <button
                        onClick={() => navigate('/recommendations', {
                          state: { text: entry.text_input, mode: entry.recommendation_mode }
                        })}
                        className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
                      >
                        <span>Re-run recommendations for this log entry</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MoodHistoryPage;
