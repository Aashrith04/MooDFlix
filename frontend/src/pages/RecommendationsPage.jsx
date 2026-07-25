import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, RefreshCw, SlidersHorizontal, AlertCircle, ArrowLeft, Globe, Film, Search } from 'lucide-react';
import {
  getRecommendations, getFavorites, addFavorite, removeFavorite,
  getWatched, addWatched, removeWatched, addHidden
} from '../services/api';
import OttSectionRow from '../components/OttSectionRow';
import SkeletonSectionRow from '../components/SkeletonSectionRow';
import FilterBar from '../components/FilterBar';
import ExplainableAI from '../components/ExplainableAI';
import MovieDetailsModal from '../components/MovieDetailsModal';
import TrailerModal from '../components/TrailerModal';
import { useToast } from '../context/ToastContext';

const MODES = [
  { id: 'Match My Mood', label: 'Match My Mood', icon: '🎭' },
  { id: 'Cheer Me Up', label: 'Cheer Me Up', icon: '☀️' },
  { id: 'Inspire Me', label: 'Inspire Me', icon: '🚀' },
  { id: 'Make Me Laugh', label: 'Make Me Laugh', icon: '😂' },
  { id: 'Surprise Me', label: 'Surprise Me', icon: '🔮' },
];

const RecommendationsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const initialText = location.state?.text || "I feel lonely today.";
  const initialMode = location.state?.mode || "Match My Mood";
  const initialLang = location.state?.language || "Any Language";
  const initialPlatform = location.state?.streaming_platform || "Any Platform";
  const initialType = location.state?.media_type || "All Types";

  const [inputText, setInputText] = useState(initialText);
  const [currentMode, setCurrentMode] = useState(initialMode);
  const [selectedLanguage, setSelectedLanguage] = useState(initialLang);
  const [selectedPlatform, setSelectedPlatform] = useState(initialPlatform);
  const [selectedType, setSelectedType] = useState(initialType);
  const [selectedGenre, setSelectedGenre] = useState('All Genres');
  const [selectedEra, setSelectedEra] = useState('All Eras');
  const [minRating, setMinRating] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [watchedIds, setWatchedIds] = useState(new Set());

  // Modal states
  const [selectedMovieForDetails, setSelectedMovieForDetails] = useState(null);
  const [selectedMovieForTrailer, setSelectedMovieForTrailer] = useState(null);

  const fetchUserData = async () => {
    try {
      const [favs, watched] = await Promise.all([getFavorites(), getWatched()]);
      setFavoriteIds(new Set(favs.map((f) => f.movie_id)));
      setWatchedIds(new Set(watched.map((w) => w.movie_id)));
    } catch (err) {
      console.error("Error fetching user lists:", err);
    }
  };

  const fetchRecommendationsList = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getRecommendations({
        text: inputText,
        mode: currentMode,
        language: selectedLanguage,
        streaming_platform: selectedPlatform,
        media_type: selectedType,
        topK: 10
      });
      setData(res);
    } catch (err) {
      console.error("Recommendation error:", err);
      setError("Failed to fetch recommendations. Ensure FastAPI backend is running.");
      addToast("Failed to load recommendations. Check backend server.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
    fetchRecommendationsList();
  }, [currentMode, selectedLanguage, selectedPlatform, selectedType]);

  const handleToggleFavorite = async (movieId) => {
    try {
      if (favoriteIds.has(movieId)) {
        await removeFavorite(movieId);
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          next.delete(movieId);
          return next;
        });
        addToast("Removed from favorites.", "info");
      } else {
        await addFavorite(movieId);
        setFavoriteIds((prev) => new Set(prev).add(movieId));
        addToast("Added to favorites!", "success");
      }
    } catch (err) {
      addToast("Failed to update favorite.", "error");
    }
  };

  const handleToggleWatched = async (movieId) => {
    try {
      if (watchedIds.has(movieId)) {
        await removeWatched(movieId);
        setWatchedIds((prev) => {
          const next = new Set(prev);
          next.delete(movieId);
          return next;
        });
        addToast("Marked as unwatched.", "info");
      } else {
        await addWatched(movieId);
        setWatchedIds((prev) => new Set(prev).add(movieId));
        addToast("Marked watched! Excluded from future recommendations.", "success");
        if (data) {
          const filterId = (list) => (list || []).filter((m) => m.id !== movieId);
          setData((prev) => {
            if (!prev) return prev;
            const nextSections = prev.sections
              ? Object.fromEntries(
                  Object.entries(prev.sections).map(([k, v]) => [k, filterId(v)])
                )
              : prev.sections;
            return {
              ...prev,
              recommendations: filterId(prev.recommendations),
              sections: nextSections,
            };
          });
        }
      }
    } catch (err) {
      addToast("Failed to update watched status.", "error");
    }
  };

  const handleHideMovie = async (movieId) => {
    try {
      await addHidden(movieId);
      if (data) {
        const filterId = (list) => (list || []).filter((m) => m.id !== movieId);
        setData((prev) => {
          if (!prev) return prev;
          const nextSections = prev.sections
            ? Object.fromEntries(
                Object.entries(prev.sections).map(([k, v]) => [k, filterId(v)])
              )
            : prev.sections;
          return {
            ...prev,
            recommendations: filterId(prev.recommendations),
            sections: nextSections,
          };
        });
      }
      addToast("Movie hidden and excluded from future recommendations.", "info");
    } catch (err) {
      addToast("Failed to hide movie.", "error");
    }
  };

  // Client-side movie filtering for Genre, Era, Min Rating
  const filterMovieList = (movies = []) => {
    return movies.filter((m) => {
      if (minRating > 0 && (m.imdb_rating || 0) < minRating) return false;
      if (selectedGenre !== 'All Genres') {
        const movieGenres = Array.isArray(m.genres) ? m.genres : [];
        if (!movieGenres.some((g) => g.toLowerCase() === selectedGenre.toLowerCase())) {
          return false;
        }
      }
      if (selectedEra !== 'All Eras') {
        const yr = m.release_year || 2020;
        if (selectedEra.includes('2020s') && yr < 2020) return false;
        if (selectedEra.includes('2010s') && (yr < 2010 || yr > 2019)) return false;
        if (selectedEra.includes('2000s') && (yr < 2000 || yr > 2009)) return false;
        if (selectedEra.includes('1990s') && yr >= 2000) return false;
      }
      return true;
    });
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 text-xs font-semibold transition-all shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Input</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Sparkles className="w-4 h-4 text-red-500" />
          <span>Multilingual Semantic Vector Search Engine</span>
        </div>
      </div>

      {/* Emotion Dashboard Banner */}
      {data && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 sm:p-8 rounded-3xl border border-red-500/20 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
              User Emotion Context
            </span>
            <blockquote className="text-xl sm:text-2xl font-black text-white italic">
              "{data.input_text}"
            </blockquote>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <div className="px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-xs font-extrabold uppercase flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                Mood: {data.detected_emotion}
              </div>

              {data.detected_intent && (
                <div className="px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                  Intent: {data.detected_intent}
                </div>
              )}

              {Array.isArray(data.detected_genres) && data.detected_genres.length > 0 && (
                <div className="px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-bold">
                  Genres: {data.detected_genres.slice(0, 3).join(', ')}
                </div>
              )}

              <div className="px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-bold">
                Confidence: {Math.round((data.confidence || 0.88) * 100)}%
              </div>

              <div className="px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-bold">
                Mode: {data.recommendation_mode}
              </div>

              {selectedLanguage !== "Any Language" && (
                <div className="px-3 py-1 rounded-full bg-blue-950/60 border border-blue-500/30 text-blue-300 text-xs font-bold flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  <span>{selectedLanguage}</span>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => fetchRecommendationsList()}
            className="px-4 py-2.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-md shrink-0"
          >
            <RefreshCw className="w-4 h-4 text-red-500" />
            <span>Re-analyze</span>
          </button>
        </motion.div>
      )}

      {/* Filter Controls Bar */}
      <FilterBar
        selectedLanguage={selectedLanguage}
        onLanguageChange={setSelectedLanguage}
        selectedPlatform={selectedPlatform}
        onPlatformChange={setSelectedPlatform}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        selectedGenre={selectedGenre}
        onGenreChange={setSelectedGenre}
        selectedEra={selectedEra}
        onEraChange={setSelectedEra}
        minRating={minRating}
        onMinRatingChange={setMinRating}
        onResetFilters={() => {
          setSelectedLanguage("Any Language");
          setSelectedPlatform("Any Platform");
          setSelectedType("All Types");
          setSelectedGenre("All Genres");
          setSelectedEra("All Eras");
          setMinRating(0);
        }}
      />

      {/* Mode Switcher Tabs */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-red-500" />
          <span>Recommendation Strategy Mode</span>
        </h2>

        <div className="flex flex-wrap gap-2">
          {MODES.map((mode) => {
            const isActive = currentMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => setCurrentMode(mode.id)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm ${
                  isActive
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/30 ring-2 ring-red-500 scale-105'
                    : 'bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <span>{mode.icon}</span>
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Movie Recommendations — Horizontally Scrollable OTT rows */}
      <div className="space-y-6">
        {/* Loading Skeletons */}
        {loading && (
          <div className="space-y-8">
            <SkeletonSectionRow />
            <SkeletonSectionRow />
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="p-8 rounded-3xl bg-rose-950/30 border border-rose-900/50 text-center space-y-4 max-w-xl mx-auto my-12 shadow-2xl">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
            <h3 className="text-lg font-bold text-white">Backend Connection Required</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">{error}</p>
            <button
              onClick={() => fetchRecommendationsList()}
              className="px-6 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-500 transition-all shadow-lg"
            >
              Retry Request
            </button>
          </div>
        )}

        {!loading && !error && data && (() => {
          const sectionOrder = [
            'Perfect Matches',
            'Editor\'s Picks',
            'Top Rated',
            'Trending Now',
            'Hidden Gems',
            'New Releases',
            'Original Language',
            'Dubbed Recommendations',
            'Based On Your Favorites',
            'Similar Movies',
          ];

          const sections = data.sections && typeof data.sections === 'object'
            ? sectionOrder
                .filter((name) => Array.isArray(data.sections[name]) && data.sections[name].length > 0)
                .map((name) => ({
                  name,
                  movies: filterMovieList(data.sections[name]),
                  subtitle: name === 'Dubbed Recommendations' ? 'Shown separately — native dubbed audio options' : undefined,
                }))
                .filter((sec) => sec.movies.length > 0)
            : [];

          const fallback = filterMovieList(data.recommendations || []);
          const rows = sections.length > 0
            ? sections
            : [{ name: 'Top Recommendations', movies: fallback }];

          if (rows.every((r) => r.movies.length === 0)) {
            return (
              <div className="glass-panel p-12 rounded-3xl text-center space-y-3 max-w-md mx-auto my-12 border border-zinc-800">
                <Film className="w-12 h-12 text-zinc-600 mx-auto" />
                <h3 className="text-lg font-bold text-white">No Movies Match Active Filters</h3>
                <p className="text-xs text-zinc-400">
                  Try adjusting or resetting your filter criteria to view recommendations.
                </p>
                <button
                  onClick={() => {
                    setSelectedLanguage("Any Language");
                    setSelectedPlatform("Any Platform");
                    setSelectedType("All Types");
                    setSelectedGenre("All Genres");
                    setSelectedEra("All Eras");
                    setMinRating(0);
                  }}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold shadow-md hover:bg-red-500 transition-all"
                >
                  Reset All Filters
                </button>
              </div>
            );
          }

          return rows.map((row) => (
            <OttSectionRow
              key={row.name}
              title={row.name}
              subtitle={row.subtitle}
              movies={row.movies}
              favoriteIds={favoriteIds}
              watchedIds={watchedIds}
              onToggleFavorite={handleToggleFavorite}
              onToggleWatched={handleToggleWatched}
              onHideMovie={handleHideMovie}
              onSelectMovie={(movie) => setSelectedMovieForDetails(movie)}
            />
          ));
        })()}
      </div>

      {/* EXPLAINABLE AI SECTION */}
      {!loading && data && (
        <ExplainableAI
          detectedEmotion={data.detected_emotion}
          confidence={data.confidence}
          recommendationMode={data.recommendation_mode}
          languageFilter={data.language_filter || selectedLanguage}
          platformFilter={data.platform_filter || selectedPlatform}
          totalResults={data.recommendations?.length || 0}
          detectedIntent={data.detected_intent}
          detectedGenres={data.detected_genres}
        />
      )}

      {/* Full Movie Details Modal */}
      <MovieDetailsModal
        isOpen={Boolean(selectedMovieForDetails)}
        onClose={() => setSelectedMovieForDetails(null)}
        movie={selectedMovieForDetails}
        isFavorite={selectedMovieForDetails ? favoriteIds.has(selectedMovieForDetails.id) : false}
        isWatched={selectedMovieForDetails ? watchedIds.has(selectedMovieForDetails.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onToggleWatched={handleToggleWatched}
        onHideMovie={handleHideMovie}
        onWatchTrailer={(movie) => {
          setSelectedMovieForDetails(null);
          setSelectedMovieForTrailer(movie);
        }}
      />

      {/* Standalone Trailer Modal */}
      {selectedMovieForTrailer && (
        <TrailerModal
          isOpen={Boolean(selectedMovieForTrailer)}
          onClose={() => setSelectedMovieForTrailer(null)}
          trailerUrl={selectedMovieForTrailer.trailer_url}
          title={selectedMovieForTrailer.title}
        />
      )}
    </div>
  );
};

export default RecommendationsPage;
