import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';
import ScrambleText from './motion/ScrambleText';

const OttSectionRow = ({
  indexLabel,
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

  const handleScroll = (direction) => {
    if (!rowRef.current) return;
    const scrollAmount = direction === 'left' ? -420 : 420;
    rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  const handleWheel = (e) => {
    if (!rowRef.current) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (e.shiftKey && e.deltaY !== 0) {
      rowRef.current.scrollLeft += e.deltaY;
    }
  };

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

  return (
    <section className="relative space-y-5 my-12 group/row">
      {/* Row Header */}
      <div className="flex items-end justify-between gap-4 border-b border-[#eceff3]/10 pb-3 px-1">
        <div className="space-y-1">
          <div className="flex items-baseline gap-3">
            {indexLabel && (
              <span className="font-mono text-xs text-[#86bece] tracking-[0.2em]">
                {indexLabel}
              </span>
            )}
            <ScrambleText
              as="h2"
              text={title}
              className="font-display text-xl sm:text-2xl font-bold text-[#eceff3] tracking-[-0.02em]"
            />
            <span className="font-mono text-[10px] text-[#eceff3]/45 tracking-[0.14em]">
              [{String(deduplicatedMovies.length).padStart(2, '0')}]
            </span>
          </div>
          {subtitle && (
            <p className="text-xs text-[#eceff3]/50">{subtitle}</p>
          )}
        </div>

        {/* Scroll Controls */}
        <div className="hidden sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleScroll('left')}
            disabled={!canScrollLeft}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors duration-200 ${
              canScrollLeft
                ? 'border-[#eceff3]/20 text-[#eceff3] hover:border-[#86bece] hover:text-[#86bece]'
                : 'border-[#eceff3]/[0.08] text-[#eceff3]/25 cursor-not-allowed'
            }`}
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleScroll('right')}
            disabled={!canScrollRight}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors duration-200 ${
              canScrollRight
                ? 'border-[#eceff3]/20 text-[#eceff3] hover:border-[#86bece] hover:text-[#86bece]'
                : 'border-[#eceff3]/[0.08] text-[#eceff3]/25 cursor-not-allowed'
            }`}
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Row Container */}
      <div className="relative">
        {canScrollLeft && (
          <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-[#060709] via-[#060709]/70 to-transparent z-10 pointer-events-none" />
        )}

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

        {canScrollRight && (
          <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-[#060709] via-[#060709]/70 to-transparent z-10 pointer-events-none" />
        )}
      </div>
    </section>
  );
};

export default OttSectionRow;
