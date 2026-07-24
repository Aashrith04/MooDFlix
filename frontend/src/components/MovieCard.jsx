import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Play, Heart, Sparkles, Clock, Calendar, Info, Eye, EyeOff, Globe, Tv } from 'lucide-react';
import TrailerModal from './TrailerModal';

const MovieCard = ({
  movie,
  isFavorite = false,
  isWatched = false,
  onToggleFavorite,
  onToggleWatched,
  onHideMovie
}) => {
  const [showTrailer, setShowTrailer] = useState(false);

  const fallbackPoster = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80';

  const genres = Array.isArray(movie.genres) ? movie.genres : [];
  const platforms = Array.isArray(movie.streaming_platforms) ? movie.streaming_platforms : [];
  const langName = movie.language_name || movie.original_language || 'English';

  return (
    <>
      <motion.div
        whileHover={{ y: -6, scale: 1.015 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="group relative bg-zinc-900/90 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-red-950/40 hover:border-red-500/40 transition-all duration-300 flex flex-col h-full"
      >
        {/* Poster Image Container */}
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950">
          <img
            src={movie.poster_url || fallbackPoster}
            alt={movie.title}
            onError={(e) => { e.target.src = fallbackPoster; }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent opacity-85 group-hover:opacity-90 transition-opacity" />

          {/* Top Floating Actions & Badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
            {/* IMDb Rating */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-yellow-500/40 text-yellow-400 text-xs font-black shadow-lg">
              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
              <span>{movie.imdb_rating ? movie.imdb_rating.toFixed(1) : '7.5'}</span>
            </div>

            {/* Quick Actions (Favorite, Watched, Hide) */}
            <div className="flex items-center gap-1.5">
              {/* Favorite Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite && onToggleFavorite(movie.id);
                }}
                className={`p-2 rounded-full backdrop-blur-md border transition-all duration-200 shadow-lg ${
                  isFavorite
                    ? 'bg-red-600 border-red-500 text-white shadow-red-600/50 scale-110'
                    : 'bg-black/60 border-white/20 text-white/80 hover:text-white hover:bg-red-600/80 hover:border-red-500'
                }`}
                title={isFavorite ? 'Remove Favorite' : 'Save Favorite'}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
              </button>

              {/* Watched Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatched && onToggleWatched(movie.id);
                }}
                className={`p-2 rounded-full backdrop-blur-md border transition-all duration-200 shadow-lg ${
                  isWatched
                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-emerald-600/50'
                    : 'bg-black/60 border-white/20 text-white/80 hover:text-white hover:bg-emerald-600/80'
                }`}
                title={isWatched ? 'Mark Unwatched' : 'Mark Already Watched'}
              >
                <Eye className={`w-4 h-4 ${isWatched ? 'stroke-[2.5]' : ''}`} />
              </button>

              {/* Hide Button */}
              {onHideMovie && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onHideMovie(movie.id);
                  }}
                  className="p-2 rounded-full bg-black/60 border border-white/20 text-zinc-400 hover:text-rose-400 hover:bg-rose-950/80 hover:border-rose-500 backdrop-blur-md transition-all shadow-lg"
                  title="Hide Recommendation"
                >
                  <EyeOff className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Similarity & Language Badges */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10">
            {movie.similarity_score && (
              <div className="px-3 py-1 rounded-xl bg-red-600/90 text-white text-xs font-black tracking-wider uppercase backdrop-blur-md shadow-md flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                <span>{Math.round(movie.similarity_score * 100)}% Match</span>
              </div>
            )}

            <div className="px-2.5 py-1 rounded-xl bg-zinc-900/90 border border-white/10 text-zinc-200 text-[11px] font-bold uppercase backdrop-blur-md flex items-center gap-1">
              <Globe className="w-3 h-3 text-red-400" />
              <span>{langName}</span>
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5 flex flex-col flex-1 gap-4">
          {/* Title & Metadata */}
          <div>
            <h3 className="text-xl font-black text-white group-hover:text-red-500 transition-colors line-clamp-1">
              {movie.title}
            </h3>
            <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
              <span className="flex items-center gap-1 font-medium">
                <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                {movie.release_year}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-medium">
                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                {movie.runtime} min
              </span>
            </div>
          </div>

          {/* PROMINENT AI EXPLANATION BOX (HIGH CONTRAST & TYPOGRAPHY) */}
          {movie.recommendation_reason && (
            <div className="p-4 rounded-2xl bg-amber-950/35 border border-amber-500/40 text-amber-100 shadow-inner flex gap-3 items-start relative overflow-hidden">
              <div className="p-1.5 rounded-xl bg-amber-500/20 text-amber-400 shrink-0 mt-0.5 border border-amber-500/30">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 block">
                  AI Recommendation Rationale
                </span>
                <p className="text-sm font-semibold leading-snug text-amber-100/95 italic">
                  "{movie.recommendation_reason}"
                </p>
              </div>
            </div>
          )}

          {/* Genres & Streaming Badges */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {genres.slice(0, 3).map((genre, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 text-[11px] font-semibold border border-zinc-700/60"
                >
                  {genre}
                </span>
              ))}
            </div>

            {platforms.length > 0 && (
              <div className="flex items-center gap-1 text-[11px] text-zinc-400 font-medium">
                <Tv className="w-3 h-3 text-purple-400" />
                <span>On: {platforms.slice(0, 2).join(', ')}</span>
              </div>
            )}
          </div>

          {/* Overview */}
          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
            {movie.overview}
          </p>

          {/* Bottom Action Button */}
          <div className="mt-auto pt-3 border-t border-zinc-800/80">
            <button
              onClick={() => setShowTrailer(true)}
              className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 transition-all"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Watch Trailer</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Trailer Video Modal */}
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
