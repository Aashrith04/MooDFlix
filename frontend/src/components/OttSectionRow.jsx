import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import MovieCard from './MovieCard';

const SECTION_ICONS = {
  'Perfect Matches': '🎯',
  'Editor\'s Picks': '⭐',
  'Top Rated': '🏆',
  'Trending Now': '🔥',
  'Hidden Gems': '💎',
  'New Releases': '🆕',
  'Original Language': '🌍',
  'Dubbed Recommendations': '🎥',
  'Based On Your Favorites': '❤️',
  'Similar Movies': '🎬',
  'Top Recommendations': '🍿',
};

const OttSectionRow = ({
  title,
  subtitle,
  movies = [],
  favoriteIds = new Set(),
  watchedIds = new Set(),
  onToggleFavorite,
  onToggleWatched,
  onHideMovie,
  onSelectMovie,
}) => {
  const rowRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  // Check scroll positions
  const checkScroll = () => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    const row = rowRef.current;
    if (row) {
      row.addEventListener('scroll', checkScroll);
      window.addEventListener('resize', checkScroll);
    }
    return () => {
      if (row) row.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [movies]);

  // Smooth button scroll
  const handleScroll = (direction) => {
    if (!rowRef.current) return;
    const scrollAmount = direction === 'left' ? -420 : 420;
    rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  // Mouse wheel horizontal scroll listener
  const handleWheel = (e) => {
    if (!rowRef.current) return;
    if (e.deltaY !== 0) {
      rowRef.current.scrollLeft += e.deltaY;
    }
  };

  // Mouse drag scrolling
  const handleMouseDown = (e) => {
    if (!rowRef.current) return;
    setIsMouseDown(true);
    setStartX(e.pageX - rowRef.current.offsetLeft);
    setScrollLeft(rowRef.current.scrollLeft);
  };

  const handleMouseLeaveOrUp = () => {
    setIsMouseDown(false);
  };

  const handleMouseMove = (e) => {
    if (!isMouseDown || !rowRef.current) return;
    e.preventDefault();
    const x = e.pageX - rowRef.current.offsetLeft;
    const walk = (x - startX) * 1.8;
    rowRef.current.scrollLeft = scrollLeft - walk;
  };

  // Deduplicate movies inside row
  const deduplicatedMovies = React.useMemo(() => {
    const seen = new Set();
    const unique = [];
    for (const movie of movies) {
      const key = `${movie.id}-${movie.tmdb_id || movie.title}`.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(movie);
      }
    }
    return unique;
  }, [movies]);

  if (!deduplicatedMovies.length) return null;

  const icon = SECTION_ICONS[title] || '🍿';

  return (
    <div className="relative space-y-4 my-8 group/row">
      {/* Row Header */}
      <div className="flex items-end justify-between px-1">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="text-xl sm:text-2xl" role="img" aria-label={title}>
              {icon}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {title}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-zinc-800/90 border border-zinc-700/60 text-zinc-300 text-xs font-bold shadow-sm">
              {deduplicatedMovies.length}
            </span>
          </div>
          {subtitle && (
            <p className="text-xs text-zinc-400 font-medium pl-9">{subtitle}</p>
          )}
        </div>

        {/* Scroll Controls */}
        <div className="hidden sm:flex items-center gap-2 opacity-80 group-hover/row:opacity-100 transition-opacity">
          <button
            onClick={() => handleScroll('left')}
            disabled={!canScrollLeft}
            className={`p-2 rounded-full border transition-all shadow-md ${
              canScrollLeft
                ? 'bg-zinc-900 border-zinc-700 text-white hover:bg-red-600 hover:border-red-500'
                : 'bg-zinc-950/50 border-zinc-800 text-zinc-600 cursor-not-allowed'
            }`}
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleScroll('right')}
            disabled={!canScrollRight}
            className={`p-2 rounded-full border transition-all shadow-md ${
              canScrollRight
                ? 'bg-zinc-900 border-zinc-700 text-white hover:bg-red-600 hover:border-red-500'
                : 'bg-zinc-950/50 border-zinc-800 text-zinc-600 cursor-not-allowed'
            }`}
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Row Container */}
      <div className="relative">
        {/* Left Shadow Gradient Indicator */}
        {canScrollLeft && (
          <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-zinc-950 via-zinc-950/70 to-transparent z-10 pointer-events-none transition-opacity" />
        )}

        {/* Scrollable Track */}
        <div
          ref={rowRef}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeaveOrUp}
          onMouseUp={handleMouseLeaveOrUp}
          onMouseMove={handleMouseMove}
          className={`flex gap-5 overflow-x-auto scrollbar-none py-3 px-1 scroll-smooth select-none ${
            isMouseDown ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {deduplicatedMovies.map((movie) => (
            <div
              key={`${movie.id}-${movie.tmdb_id || movie.title}`}
              className="w-72 sm:w-80 shrink-0 flex flex-col"
            >
              <MovieCard
                movie={movie}
                isFavorite={favoriteIds.has(movie.id)}
                isWatched={watchedIds.has(movie.id)}
                onToggleFavorite={onToggleFavorite}
                onToggleWatched={onToggleWatched}
                onHideMovie={onHideMovie}
                onSelectMovie={onSelectMovie}
              />
            </div>
          ))}
        </div>

        {/* Right Shadow Gradient Indicator */}
        {canScrollRight && (
          <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-zinc-950 via-zinc-950/70 to-transparent z-10 pointer-events-none transition-opacity" />
        )}
      </div>
    </div>
  );
};

export default OttSectionRow;
