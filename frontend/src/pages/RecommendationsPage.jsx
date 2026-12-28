import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RefreshCw, AlertCircle, ArrowLeft, Globe, Film } from 'lucide-react';
import {
  getRecommendations, getFavorites, addFavorite, removeFavorite,
  getWatched, addWatched, removeWatched, addHidden
} from '../services/api';
import OttSectionRow from '../components/OttSectionRow';
import SkeletonSectionRow from '../components/SkeletonSectionRow';
import FilterBar, { MEDIA_TYPES } from '../components/FilterBar';
import ExplainableAI from '../components/ExplainableAI';
import MovieDetailsModal from '../components/MovieDetailsModal';
import TrailerModal from '../components/TrailerModal';
import { useToast } from '../context/ToastContext';
import ScrambleText from '../components/motion/ScrambleText';
import CrosshairReticles from '../components/motion/CrosshairReticles';
import { CYBER_EASE } from '../components/motion/constants';

const MODES = [
  { id: 'Match My Mood', index: '01', label: 'Match My Mood' },
  { id: 'Cheer Me Up', index: '02', label: 'Cheer Me Up' },
  { id: 'Inspire Me', index: '03', label: 'Inspire Me' },
  { id: 'Make Me Laugh', index: '04', label: 'Make Me Laugh' },
  { id: 'Surprise Me', index: '05', label: 'Surprise Me' },
];

const RecommendationsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const initialText = location.state?.text || 'I feel lonely today.';
  const initialMode = location.state?.mode || 'Match My Mood';
  const initialLang = location.state?.language || 'Any Language';
  const initialPlatform = location.state?.streaming_platform || 'Any Platform';
  const initialType = location.state?.media_type || 'All Types';

  const [inputText] = useState(initialText);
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
      console.error('Error fetching user lists:', err);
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
        topK: 10,
      });
      setData(res);
    } catch (err) {
      console.error('Recommendation error:', err);
      setError('Failed to fetch recommendations. Ensure FastAPI backend is running.');
      addToast('Failed to load recommendations. Check backend server.', 'error');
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
        addToast('Removed from favorites.', 'info');
      } else {
        await addFavorite(movieId);
        setFavoriteIds((prev) => new Set(prev).add(movieId));
        addToast('Added to favorites!', 'success');
      }
    } catch {
      addToast('Failed to update favorite.', 'error');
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
        addToast('Marked as unwatched.', 'info');
      } else {
        await addWatched(movieId);
        setWatchedIds((prev) => new Set(prev).add(movieId));
        addToast('Marked watched! Excluded from future recommendations.', 'success');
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
    } catch {
      addToast('Failed to update watched status.', 'error');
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
      addToast('Movie hidden and excluded from future recommendations.', 'info');
    } catch {
      addToast('Failed to hide movie.', 'error');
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
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#eceff3]/12 pb-5">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="cyber-pill-cta inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Prompt</span>
        </button>

        <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#86bece]">
          02 / Multilingual Recommendation Engine
        </div>
      </div>

      {/* Emotion Dashboard Banner */}
      {data && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: CYBER_EASE }}
          className="relative glass-panel p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <CrosshairReticles active />

          <div className="space-y-3 max-w-3xl">
            <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#86bece]">
              Active Emotion Context
            </div>
            <blockquote className="font-display text-2xl sm:text-3xl font-bold text-[#eceff3] tracking-[-0.02em] leading-snug">
              &ldquo;{data.input_text}&rdquo;
            </blockquote>

            <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[10px] uppercase tracking-[0.16em]">
              <span className="px-3 py-1 border border-[#86bece]/50 bg-[#86bece]/10 text-[#86bece] flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#86bece] animate-pulse" />
                MOOD · {data.detected_emotion}
              </span>

              {data.detected_intent && (
                <span className="px-3 py-1 border border-[#eceff3]/15 bg-[#060709] text-[#eceff3]/80">
                  INTENT · {data.detected_intent}
                </span>
              )}

              {Array.isArray(data.detected_genres) && data.detected_genres.length > 0 && (
                <span className="px-3 py-1 border border-[#eceff3]/15 bg-[#060709] text-[#eceff3]/80">
                  GENRES · {data.detected_genres.slice(0, 3).join(', ')}
                </span>
              )}

              <span className="px-3 py-1 border border-[#eceff3]/15 bg-[#060709] text-[#eceff3]/80">
                CONF · {Math.round((data.confidence || 0.88) * 100)}%
              </span>

              <span className="px-3 py-1 border border-[#eceff3]/15 bg-[#060709] text-[#eceff3]/80">
                MODE · {data.recommendation_mode}
              </span>

              {selectedLanguage !== 'Any Language' && (
                <span className="px-3 py-1 border border-[#eceff3]/15 bg-[#060709] text-[#eceff3]/80 flex items-center gap-1.5">
                  <Globe className="w-3 h-3 text-[#86bece]" />
                  {selectedLanguage}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchRecommendationsList()}
            className="cyber-pill-cta px-5 py-2.5 rounded-full text-xs font-medium flex items-center gap-2 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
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
          setSelectedLanguage('Any Language');
          setSelectedPlatform('Any Platform');
          setSelectedType('All Types');
          setSelectedGenre('All Genres');
          setSelectedEra('All Eras');
          setMinRating(0);
        }}
      />

      {/* Sliding Pill Switchers: Recommendation Strategy Mode & Media Format */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Strategy Mode Sliding Solid #f0f0eb Pills */}
        <div className="space-y-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#eceff3]/50">
            Recommendation Strategy Mode
          </div>
          <div className="flex flex-wrap gap-1.5 p-1.5 border border-[#eceff3]/12 bg-[#0b0d12]/80 rounded-full w-fit max-w-full">
            {MODES.map((mode) => {
              const isActive = currentMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setCurrentMode(mode.id)}
                  className={`relative px-4 py-2 rounded-full text-xs font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-[#060709]'
                      : 'text-[#eceff3]/65 hover:text-[#eceff3]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="rec-mode-pill"
                      transition={{ duration: 0.35, ease: CYBER_EASE }}
                      className="absolute inset-0 rounded-full bg-[#f0f0eb]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                    <span className={`font-mono text-[9px] ${isActive ? 'text-[#060709]/60' : 'text-[#86bece]'}`}>
                      {mode.index}
                    </span>
                    <span>{mode.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Media Type Sliding Solid #f0f0eb Pills */}
        <div className="space-y-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#eceff3]/50">
            Media Format Filter
          </div>
          <div className="flex flex-wrap gap-1.5 p-1.5 border border-[#eceff3]/12 bg-[#0b0d12]/80 rounded-full w-fit max-w-full">
            {MEDIA_TYPES.map((type) => {
              const isActive = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`relative px-3.5 py-2 rounded-full text-xs font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-[#060709]'
                      : 'text-[#eceff3]/65 hover:text-[#eceff3]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="rec-type-pill"
                      transition={{ duration: 0.35, ease: CYBER_EASE }}
                      className="absolute inset-0 rounded-full bg-[#f0f0eb]"
                    />
                  )}
                  <span className="relative z-10 whitespace-nowrap">{type}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Movie Recommendations — Horizontally Scrollable OTT rows */}
      <div className="space-y-6 pt-2">
        {/* Loading Skeletons */}
        {loading && (
          <div className="space-y-8">
            <SkeletonSectionRow />
            <SkeletonSectionRow />
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="relative p-10 border border-rose-500/30 bg-[#0b0d12] text-center space-y-4 max-w-xl mx-auto my-12">
            <CrosshairReticles />
            <AlertCircle className="w-10 h-10 text-[#E50914] mx-auto" />
            <ScrambleText
              as="h3"
              text="Backend Connection Required"
              className="font-display text-xl font-bold text-[#eceff3]"
            />
            <p className="text-sm text-[#eceff3]/60 leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={() => fetchRecommendationsList()}
              className="cyber-pill-cta px-6 py-2.5 rounded-full text-xs font-medium"
            >
              Retry Request
            </button>
          </div>
        )}

        {!loading && !error && data && (() => {
          const sectionOrder = [
            'Perfect Matches',
            "Editor's Picks",
            'Top Rated',
            'Trending Now',
            'Hidden Gems',
            'New Releases',
            'Original Language',
            'Dubbed Recommendations',
            'Based On Your Favorites',
            'Similar Movies',
          ];

          const sections =
            data.sections && typeof data.sections === 'object'
              ? sectionOrder
                  .filter((name) => Array.isArray(data.sections[name]) && data.sections[name].length > 0)
                  .map((name) => ({
                    name,
                    movies: filterMovieList(data.sections[name]),
                    subtitle:
                      name === 'Dubbed Recommendations'
                        ? 'Shown separately — native dubbed audio options'
                        : undefined,
                  }))
                  .filter((sec) => sec.movies.length > 0)
              : [];

          const fallback = filterMovieList(data.recommendations || []);
          const rows =
            sections.length > 0
              ? sections
              : [{ name: 'Top Recommendations', movies: fallback }];

          if (rows.every((r) => r.movies.length === 0)) {
            return (
              <div className="relative glass-panel p-12 text-center space-y-4 max-w-md mx-auto my-12">
                <CrosshairReticles />
                <Film className="w-10 h-10 text-[#86bece]/60 mx-auto" />
                <h3 className="font-display text-lg font-bold text-[#eceff3]">
                  No Movies Match Active Filters
                </h3>
                <p className="text-xs text-[#eceff3]/55">
                  Try adjusting or resetting your filter criteria to view recommendations.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLanguage('Any Language');
                    setSelectedPlatform('Any Platform');
                    setSelectedType('All Types');
                    setSelectedGenre('All Genres');
                    setSelectedEra('All Eras');
                    setMinRating(0);
                  }}
                  className="cyber-pill-cta px-5 py-2 rounded-full text-xs font-medium"
                >
                  Reset All Filters
                </button>
              </div>
            );
          }

          return rows.map((row, idx) => (
            <OttSectionRow
              key={row.name}
              indexLabel={String(idx + 1).padStart(2, '0')}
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

      {/* EXPLAINABLE AI RADIAL NODE GRAPH */}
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
