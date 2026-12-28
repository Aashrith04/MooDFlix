import React, { useState } from 'react';
import { Star, Play, Heart, Sparkles, Clock, Calendar, Info, Eye, EyeOff, Globe, Tv } from 'lucide-react';
import TrailerModal from './TrailerModal';
import { Tilt3DCard, MagneticButton, MOTION_3D } from './motion';

const MovieCard = ({
  movie,
  isFavorite = false,
  isWatched = false,
  onToggleFavorite,
  onToggleWatched,
  onHideMovie,
  onSelectMovie,
  onWatchTrailer,
}) => {
  const [showTrailer, setShowTrailer] = useState(false);

  const fallbackPoster =
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80';

  const genres = Array.isArray(movie.genres) ? movie.genres : [];
  const platforms = Array.isArray(movie.streaming_platforms) ? movie.streaming_platforms : [];
  const langName = movie.language_name || movie.original_language || 'English';

  const ottScore = movie.ott_score
    ? Math.round(movie.ott_score)
    : Math.round((movie.imdb_rating || 7.5) * 10 + Math.min(10, (movie.popularity || 10) / 10));

  const handleCardClick = (e) => {
    if (e.target.closest('button')) return;
    if (onSelectMovie) {
      onSelectMovie(movie);
    }
  };

  const handleTrailerClick = (e) => {
    e.stopPropagation();
    if (onWatchTrailer) {
      onWatchTrailer(movie);
    } else {
      setShowTrailer(true);
    }
  };

  return (
    <>
      <Tilt3DCard
        maxTilt={MOTION_3D.cardMaxTilt}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleCardClick(e);
          }
        }}
        tabIndex={0}
        role="button"
        aria-label={`View details for ${movie.title}`}
        className="h-full cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#86bece]"
        innerClassName="group bg-[#0b0d12]/92 border border-[#eceff3]/12 hover:border-[#86bece]/55 hover:shadow-[0_24px_48px_rgba(0,0,0,0.6),0_0_28px_rgba(134,190,206,0.18)] transition-colors duration-300 flex flex-col h-full"
      >
        {/* Poster Image Container */}
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#060709]">
          <img
            src={movie.poster_url || fallbackPoster}
            alt={movie.title}
            loading="lazy"
            onError={(e) => {
              e.target.src = fallbackPoster;
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />

          {/* Diagonal Glass Sheen Streak on Hover */}
          <div aria-hidden="true" className="poster-sheen z-[5]" />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d12] via-[#060709]/25 to-transparent opacity-90 z-[4]" />

          {/* Top Floating Actions & Badges (raised 3D plane) */}
          <div
            style={{ transform: 'translateZ(26px)' }}
            className="absolute top-3 left-3 right-3 flex items-center justify-between z-10"
          >
            <div className="flex items-center gap-1.5 drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]">
              <div className="flex items-center gap-1 px-2 py-1 bg-[#060709]/88 backdrop-blur-md border border-amber-400/35 text-amber-300 font-mono text-[11px] font-medium">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span>{movie.imdb_rating ? movie.imdb_rating.toFixed(1) : '7.5'}</span>
              </div>
              <div className="hidden sm:flex items-center px-2 py-1 bg-[#060709]/88 backdrop-blur-md border border-[#86bece]/35 text-[#86bece] font-mono text-[10px]">
                {ottScore} OTT
              </div>
            </div>

            {/* Quick Magnetic Actions */}
            <div className="flex items-center gap-1.5 drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]">
              <MagneticButton strength={4} sheen={false} className="rounded-full">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite?.(movie.id);
                  }}
                  className={`p-2 rounded-full backdrop-blur-md border transition-colors duration-200 ${
                    isFavorite
                      ? 'bg-[#E50914] border-[#E50914] text-white shadow-[0_0_16px_rgba(229,9,20,0.5)]'
                      : 'bg-[#060709]/75 border-[#eceff3]/20 text-[#eceff3]/80 hover:text-white hover:border-[#E50914]'
                  }`}
                  title={isFavorite ? 'Remove Favorite' : 'Save Favorite'}
                  aria-label={isFavorite ? 'Remove Favorite' : 'Save Favorite'}
                >
                  <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-white' : ''}`} />
                </button>
              </MagneticButton>

              <MagneticButton strength={4} sheen={false} className="rounded-full">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWatched?.(movie.id);
                  }}
                  className={`p-2 rounded-full backdrop-blur-md border transition-colors duration-200 ${
                    isWatched
                      ? 'bg-[#86bece] border-[#86bece] text-[#060709] shadow-glow-cyan-sm'
                      : 'bg-[#060709]/75 border-[#eceff3]/20 text-[#eceff3]/80 hover:border-[#86bece] hover:text-[#86bece]'
                  }`}
                  title={isWatched ? 'Mark Unwatched' : 'Mark Already Watched'}
                  aria-label={isWatched ? 'Mark Unwatched' : 'Mark Already Watched'}
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              </MagneticButton>

              {onHideMovie && (
                <MagneticButton strength={4} sheen={false} className="rounded-full">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onHideMovie(movie.id);
                    }}
                    className="p-2 rounded-full bg-[#060709]/75 border border-[#eceff3]/20 text-[#eceff3]/60 hover:text-rose-400 hover:border-rose-400/60 backdrop-blur-md transition-colors duration-200"
                    title="Hide Recommendation"
                    aria-label="Hide Recommendation"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                  </button>
                </MagneticButton>
              )}
            </div>
          </div>

          {/* Match % & Language Telemetry (raised 3D plane) */}
          <div
            style={{ transform: 'translateZ(28px)' }}
            className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10 font-mono text-[10px] uppercase tracking-[0.12em] drop-shadow-[0_6px_14px_rgba(0,0,0,0.75)]"
          >
            {movie.similarity_score ? (
              <div className="px-2.5 py-1 bg-[#f0f0eb] text-[#060709] font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>{Math.round(movie.similarity_score * 100)}% Match</span>
              </div>
            ) : (
              <div className="px-2 py-1 bg-[#060709]/88 border border-[#eceff3]/15 text-[#eceff3]/75 flex items-center gap-1">
                <Info className="w-3 h-3 text-[#86bece]" />
                <span>Details</span>
              </div>
            )}

            <div className="px-2 py-1 bg-[#060709]/88 border border-[#eceff3]/15 text-[#eceff3]/85 flex items-center gap-1">
              <Globe className="w-3 h-3 text-[#86bece]" />
              <span>{langName}</span>
            </div>
          </div>
        </div>

        {/* Card Body (raised 3D plane for crisp parallax separation) */}
        <div
          style={{ transform: 'translateZ(24px)' }}
          className="p-5 flex flex-col flex-1 gap-3.5"
        >
          <div>
            <h3 className="font-display text-lg font-bold text-[#eceff3] group-hover:text-[#86bece] transition-colors line-clamp-1">
              {movie.title}
            </h3>
            <div className="flex items-center gap-2.5 font-mono text-[10px] text-[#eceff3]/50 mt-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {movie.release_year}
              </span>
              <span>/</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {movie.runtime}m
              </span>
            </div>
          </div>

          {movie.recommendation_reason && (
            <div className="p-3 border border-[#86bece]/25 bg-[#86bece]/[0.05] space-y-1">
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#86bece] flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" />
                AI Rationale
              </span>
              <p className="text-[11px] leading-snug text-[#eceff3]/80 line-clamp-2">
                {movie.recommendation_reason}
              </p>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {genres.slice(0, 3).map((genre, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 bg-[#060709] text-[#eceff3]/68 font-mono text-[10px] border border-[#eceff3]/12 group-hover:border-[#86bece]/30 transition-colors"
                >
                  {genre}
                </span>
              ))}
            </div>

            {platforms.length > 0 && (
              <div className="flex items-center gap-1.5 text-[11px] text-[#eceff3]/50">
                <Tv className="w-3 h-3 text-[#86bece]" />
                <span className="truncate">{platforms.slice(0, 2).join(', ')}</span>
              </div>
            )}
          </div>

          <p className="text-xs text-[#eceff3]/52 line-clamp-2 leading-relaxed">
            {movie.overview}
          </p>

          <div className="mt-auto pt-3 border-t border-[#eceff3]/10">
            <MagneticButton className="w-full rounded-full" strength={4}>
              <button
                type="button"
                onClick={handleTrailerClick}
                className="cyber-pill-cta w-full py-2.5 px-4 rounded-full text-xs font-medium flex items-center justify-center gap-2"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Watch Trailer</span>
              </button>
            </MagneticButton>
          </div>
        </div>
      </Tilt3DCard>

      <TrailerModal
        isOpen={showTrailer}
        onClose={() => setShowTrailer(false)}
        trailerUrl={movie.trailer_url}
        title={movie.title}
      />
    </>
  );
};

export default MovieCard;
