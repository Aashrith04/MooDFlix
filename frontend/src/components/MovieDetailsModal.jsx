import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Play, Star, Calendar, Clock, Globe, Heart, Eye, EyeOff,
  Sparkles, Tv, User, Film, Info, Award
} from 'lucide-react';

const MovieDetailsModal = ({
  isOpen,
  onClose,
  movie,
  isFavorite = false,
  isWatched = false,
  onToggleFavorite,
  onToggleWatched,
  onHideMovie,
  onWatchTrailer,
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose && onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !movie) return null;

  const fallbackPoster = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80';
  const backdropImg = movie.backdrop_url || movie.poster_url || fallbackPoster;
  const posterImg = movie.poster_url || fallbackPoster;

  const genres = Array.isArray(movie.genres) ? movie.genres : [];
  const platforms = Array.isArray(movie.streaming_platforms) ? movie.streaming_platforms : [];
  const castList = Array.isArray(movie.cast) ? movie.cast : [];
  const langName = movie.language_name || movie.original_language || 'English';

  const ottScore = movie.ott_score
    ? Math.round(movie.ott_score)
    : Math.round(((movie.imdb_rating || 7.5) * 10) + Math.min(10, (movie.popularity || 10) / 10));

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 lg:p-8 bg-black/85 backdrop-blur-md overflow-y-auto"
        onClick={() => onClose && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 25 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 25 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl my-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="movie-details-title"
        >
          {/* Backdrop Header Container */}
          <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-zinc-950">
            <img
              src={backdropImg}
              alt={movie.title}
              onError={(e) => { e.target.src = fallbackPoster; }}
              className="w-full h-full object-cover"
            />
            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-900/90 via-transparent to-transparent" />

            {/* Floating Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/70 border border-white/20 text-zinc-300 hover:text-white hover:bg-red-600 hover:border-red-500 backdrop-blur-md transition-all shadow-xl"
              title="Close (Esc)"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Backdrop Badges */}
            <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4 z-10">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-red-600/90 text-white text-xs font-black uppercase tracking-wider shadow-lg flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-yellow-300" />
                  <span>OTT Quality Score: {ottScore}/100</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-zinc-900/90 border border-white/10 text-zinc-200 text-xs font-bold uppercase backdrop-blur-md flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-red-400" />
                  <span>{langName}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Modal Main Content */}
          <div className="p-6 sm:p-8 space-y-6 relative">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              {/* Poster Image */}
              <div className="w-36 sm:w-48 shrink-0 -mt-20 sm:-mt-28 relative z-20 shadow-2xl rounded-2xl overflow-hidden border-2 border-zinc-700 bg-zinc-950">
                <img
                  src={posterImg}
                  alt={movie.title}
                  onError={(e) => { e.target.src = fallbackPoster; }}
                  className="w-full aspect-[2/3] object-cover"
                />
              </div>

              {/* Title & Core Metadata */}
              <div className="space-y-3 flex-1">
                <div>
                  <h2
                    id="movie-details-title"
                    className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight"
                  >
                    {movie.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400 mt-2 font-medium">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                      {movie.release_year}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" />
                      {movie.runtime} mins
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-yellow-400 font-bold">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      {movie.imdb_rating ? movie.imdb_rating.toFixed(1) : '7.5'} / 10
                      {movie.vote_count ? ` (${movie.vote_count.toLocaleString()} votes)` : ''}
                    </span>
                  </div>
                </div>

                {/* Genres */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {genres.map((g, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-full bg-zinc-800/90 border border-zinc-700 text-zinc-200 text-xs font-semibold"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions Bar */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-b border-zinc-800 py-4">
              <button
                onClick={() => onWatchTrailer && onWatchTrailer(movie)}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs flex items-center gap-2.5 shadow-xl shadow-red-600/30 transition-all transform hover:-translate-y-0.5"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Watch Official Trailer</span>
              </button>

              <button
                onClick={() => onToggleFavorite && onToggleFavorite(movie.id)}
                className={`px-4 py-3 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
                  isFavorite
                    ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-600/30'
                    : 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-700'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
                <span>{isFavorite ? 'Saved Favorite' : 'Save Favorite'}</span>
              </button>

              <button
                onClick={() => onToggleWatched && onToggleWatched(movie.id)}
                className={`px-4 py-3 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
                  isWatched
                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/30'
                    : 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-700'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>{isWatched ? 'Already Watched' : 'Mark Watched'}</span>
              </button>

              {onHideMovie && (
                <button
                  onClick={() => {
                    onHideMovie(movie.id);
                    onClose && onClose();
                  }}
                  className="px-4 py-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-900 text-xs font-bold flex items-center gap-2 transition-all"
                  title="Hide from future recommendations"
                >
                  <EyeOff className="w-4 h-4" />
                  <span>Hide Recommendation</span>
                </button>
              )}
            </div>

            {/* AI Recommendation Rationale (If available) */}
            {movie.recommendation_reason && (
              <div className="p-5 rounded-2xl bg-amber-950/30 border border-amber-500/40 space-y-2 relative overflow-hidden">
                <div className="flex items-center gap-2 text-amber-400 text-xs font-black uppercase tracking-widest">
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  <span>AI Personalization Rationale</span>
                </div>
                <p className="text-sm font-medium leading-relaxed text-amber-100 italic">
                  "{movie.recommendation_reason}"
                </p>
              </div>
            )}

            {/* Synopsis / Overview */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                <Info className="w-4 h-4 text-red-500" />
                <span>Overview & Synopsis</span>
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed">
                {movie.overview || 'No synopsis description available.'}
              </p>
            </div>

            {/* Additional Metadata Grid: Streaming, Cast, Director */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {platforms.length > 0 && (
                <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-1.5">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Tv className="w-3.5 h-3.5 text-purple-400" />
                    <span>Streaming Availability</span>
                  </span>
                  <p className="text-xs font-semibold text-white">
                    Available on {platforms.join(', ')}
                  </p>
                </div>
              )}

              {movie.director && (
                <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-1.5">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-400" />
                    <span>Director</span>
                  </span>
                  <p className="text-xs font-semibold text-white">
                    {movie.director}
                  </p>
                </div>
              )}

              {castList.length > 0 && (
                <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-1.5 sm:col-span-2">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5 text-red-400" />
                    <span>Cast & Performers</span>
                  </span>
                  <p className="text-xs font-semibold text-zinc-200 leading-relaxed">
                    {castList.join(', ')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default MovieDetailsModal;
