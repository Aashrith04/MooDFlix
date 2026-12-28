import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Play, Star, Calendar, Clock, Globe, Heart, Eye, EyeOff,
  Sparkles, Tv, User, Film, Info, Award,
} from 'lucide-react';
import { CrosshairReticles, MagneticButton, CYBER_EASE } from './motion';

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
        onClose?.();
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

  const fallbackPoster =
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80';
  const backdropImg = movie.backdrop_url || movie.poster_url || fallbackPoster;
  const posterImg = movie.poster_url || fallbackPoster;

  const genres = Array.isArray(movie.genres) ? movie.genres : [];
  const platforms = Array.isArray(movie.streaming_platforms) ? movie.streaming_platforms : [];
  const castList = Array.isArray(movie.cast) ? movie.cast : [];
  const langName = movie.language_name || movie.original_language || 'English';

  const ottScore = movie.ott_score
    ? Math.round(movie.ott_score)
    : Math.round((movie.imdb_rating || 7.5) * 10 + Math.min(10, (movie.popularity || 10) / 10));

  return (
    <AnimatePresence>
      <div
        style={{ perspective: '1200px' }}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 lg:p-8 bg-[#060709]/88 backdrop-blur-lg overflow-y-auto"
        onClick={() => onClose?.()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotateX: 10, z: -60 }}
          animate={{ opacity: 1, scale: 1, rotateX: 0, z: 0 }}
          exit={{ opacity: 0, scale: 0.9, rotateX: 10, z: -60 }}
          transition={{ duration: 0.38, ease: CYBER_EASE }}
          style={{ transformStyle: 'preserve-3d' }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl bg-[#0b0d12] border border-[#eceff3]/15 overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.85)] my-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="movie-details-title"
        >
          <CrosshairReticles active />

          {/* Backdrop Header Container */}
          <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-[#060709]">
            <img
              src={backdropImg}
              alt={movie.title}
              onError={(e) => {
                e.target.src = fallbackPoster;
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d12] via-[#0b0d12]/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0b0d12]/90 via-transparent to-transparent" />

            <div className="absolute top-4 right-4 z-20">
              <MagneticButton strength={5} className="rounded-full">
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2.5 rounded-full bg-[#060709]/80 border border-[#eceff3]/20 text-[#eceff3]/80 hover:text-[#060709] hover:bg-[#f0f0eb] hover:border-[#f0f0eb] backdrop-blur-md transition-colors duration-200"
                  title="Close (Esc)"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </MagneticButton>
            </div>

            <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center gap-2 z-10 font-mono text-[10px] uppercase tracking-[0.16em]">
              <span className="px-3 py-1 bg-[#f0f0eb] text-[#060709] font-medium flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>OTT Score · {ottScore}/100</span>
              </span>
              <span className="px-3 py-1 bg-[#060709]/85 border border-[#86bece]/40 text-[#86bece] backdrop-blur-md flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>{langName}</span>
              </span>
            </div>
          </div>

          {/* Modal Main Content */}
          <div className="p-6 sm:p-8 space-y-6 relative">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="w-36 sm:w-44 shrink-0 -mt-20 sm:-mt-28 relative z-20 border border-[#eceff3]/25 bg-[#060709] shadow-[0_20px_48px_rgba(0,0,0,0.8)]">
                <img
                  src={posterImg}
                  alt={movie.title}
                  onError={(e) => {
                    e.target.src = fallbackPoster;
                  }}
                  className="w-full aspect-[2/3] object-cover"
                />
              </div>

              <div className="space-y-3 flex-1">
                <div>
                  <h2
                    id="movie-details-title"
                    className="font-display text-2xl sm:text-4xl font-bold text-[#eceff3] tracking-[-0.03em] leading-tight"
                  >
                    {movie.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#eceff3]/55 mt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {movie.release_year}
                    </span>
                    <span>/</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {movie.runtime} mins
                    </span>
                    <span>/</span>
                    <span className="flex items-center gap-1 text-amber-300 font-medium">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {movie.imdb_rating ? movie.imdb_rating.toFixed(1) : '7.5'} / 10
                      {movie.vote_count ? ` (${movie.vote_count.toLocaleString()})` : ''}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {genres.map((g, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 bg-[#060709] border border-[#eceff3]/12 text-[#eceff3]/75 font-mono text-[10px]"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Magnetic Quick Actions Bar */}
            <div className="flex flex-wrap items-center gap-2.5 border-t border-b border-[#eceff3]/10 py-4">
              <MagneticButton className="rounded-full" strength={5}>
                <button
                  type="button"
                  onClick={() => onWatchTrailer?.(movie)}
                  className="px-6 py-2.5 rounded-full bg-[#f0f0eb] hover:bg-[#86bece] text-[#060709] font-display font-bold text-xs flex items-center gap-2 transition-colors duration-300"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch Official Trailer</span>
                </button>
              </MagneticButton>

              <MagneticButton className="rounded-full" strength={4}>
                <button
                  type="button"
                  onClick={() => onToggleFavorite?.(movie.id)}
                  className={`px-4 py-2.5 rounded-full border text-xs font-medium flex items-center gap-2 transition-colors ${
                    isFavorite
                      ? 'bg-[#E50914] border-[#E50914] text-white'
                      : 'bg-[#060709] border-[#eceff3]/15 text-[#eceff3]/75 hover:border-[#E50914] hover:text-white'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-white' : ''}`} />
                  <span>{isFavorite ? 'Saved Favorite' : 'Save Favorite'}</span>
                </button>
              </MagneticButton>

              <MagneticButton className="rounded-full" strength={4}>
                <button
                  type="button"
                  onClick={() => onToggleWatched?.(movie.id)}
                  className={`px-4 py-2.5 rounded-full border text-xs font-medium flex items-center gap-2 transition-colors ${
                    isWatched
                      ? 'bg-[#86bece] border-[#86bece] text-[#060709]'
                      : 'bg-[#060709] border-[#eceff3]/15 text-[#eceff3]/75 hover:border-[#86bece] hover:text-[#86bece]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{isWatched ? 'Already Watched' : 'Mark Watched'}</span>
                </button>
              </MagneticButton>

              {onHideMovie && (
                <MagneticButton className="rounded-full" strength={4}>
                  <button
                    type="button"
                    onClick={() => {
                      onHideMovie(movie.id);
                      onClose?.();
                    }}
                    className="px-4 py-2.5 rounded-full bg-[#060709] border border-[#eceff3]/12 text-[#eceff3]/55 hover:text-rose-400 hover:border-rose-400/50 text-xs font-medium flex items-center gap-2 transition-colors"
                    title="Hide from future recommendations"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide</span>
                  </button>
                </MagneticButton>
              )}
            </div>

            {movie.recommendation_reason && (
              <div className="p-5 border border-[#86bece]/30 bg-[#86bece]/[0.05] space-y-2">
                <div className="flex items-center gap-2 text-[#86bece] font-mono text-[10px] uppercase tracking-[0.22em]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Personalization Rationale</span>
                </div>
                <p className="text-sm leading-relaxed text-[#eceff3]/85">
                  &ldquo;{movie.recommendation_reason}&rdquo;
                </p>
              </div>
            )}

            <div className="space-y-2">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#eceff3]/50 flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-[#86bece]" />
                <span>Overview &amp; Synopsis</span>
              </h3>
              <p className="text-sm text-[#eceff3]/70 leading-relaxed">
                {movie.overview || 'No synopsis description available.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {platforms.length > 0 && (
                <div className="p-4 bg-[#060709] border border-[#eceff3]/10 space-y-1.5">
                  <span className="font-mono text-[10px] text-[#86bece] uppercase tracking-[0.18em] flex items-center gap-1.5">
                    <Tv className="w-3 h-3" />
                    <span>Streaming Availability</span>
                  </span>
                  <p className="text-xs font-medium text-[#eceff3]">
                    Available on {platforms.join(', ')}
                  </p>
                </div>
              )}

              {movie.director && (
                <div className="p-4 bg-[#060709] border border-[#eceff3]/10 space-y-1.5">
                  <span className="font-mono text-[10px] text-[#86bece] uppercase tracking-[0.18em] flex items-center gap-1.5">
                    <User className="w-3 h-3" />
                    <span>Director</span>
                  </span>
                  <p className="text-xs font-medium text-[#eceff3]">{movie.director}</p>
                </div>
              )}

              {castList.length > 0 && (
                <div className="p-4 bg-[#060709] border border-[#eceff3]/10 space-y-1.5 sm:col-span-2">
                  <span className="font-mono text-[10px] text-[#86bece] uppercase tracking-[0.18em] flex items-center gap-1.5">
                    <Film className="w-3 h-3" />
                    <span>Cast &amp; Performers</span>
                  </span>
                  <p className="text-xs text-[#eceff3]/78 leading-relaxed">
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
