import React, { useState } from 'react';
import { Filter, Globe, Tv, Film, ChevronDown, RefreshCw, Star, Calendar, Sparkles } from 'lucide-react';
import CrosshairReticles from './motion/CrosshairReticles';

export const LANGUAGES = [
  "Any Language", "English", "Telugu", "Hindi", "Tamil", "Malayalam",
  "Kannada", "Marathi", "Bengali", "Punjabi", "Korean", "Japanese", "Spanish", "French"
];

export const PLATFORMS = [
  "Any Platform", "Netflix", "Prime Video", "Disney+ Hotstar", "JioHotstar",
  "SonyLIV", "ZEE5", "Aha", "Sun NXT", "Apple TV+", "Hulu", "Max", "Theatrical"
];

export const MEDIA_TYPES = [
  "All Types", "Movie", "TV Series", "Anime", "Documentary", "Short Film"
];

export const GENRES = [
  "All Genres", "Action", "Adventure", "Animation", "Comedy", "Crime",
  "Drama", "Fantasy", "Horror", "Mystery", "Romance", "Science Fiction", "Thriller"
];

export const ERAS = [
  "All Eras", "2020s (Recent)", "2010s", "2000s", "1990s & Classic"
];

const selectClasses =
  'w-full bg-[#060709] border border-[#eceff3]/12 px-3 py-2.5 text-xs text-[#eceff3] focus:outline-none focus:border-[#86bece] transition-colors cursor-pointer';

const FilterBar = ({
  selectedLanguage,
  onLanguageChange,
  selectedPlatform,
  onPlatformChange,
  selectedType,
  onTypeChange,
  selectedGenre = "All Genres",
  onGenreChange,
  selectedEra = "All Eras",
  onEraChange,
  minRating = 0,
  onMinRatingChange,
  onResetFilters,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const activeCount = [
    selectedLanguage !== "Any Language",
    selectedPlatform !== "Any Platform",
    selectedType !== "All Types",
    selectedGenre !== "All Genres",
    selectedEra !== "All Eras",
    minRating > 0,
  ].filter(Boolean).length;

  return (
    <div className="relative bg-[#0b0d12]/80 border border-[#eceff3]/12 p-4 sm:p-5 backdrop-blur-md space-y-4">
      <CrosshairReticles size="xs" active={activeCount > 0} />

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#eceff3]/75 hover:text-[#eceff3] transition-colors"
          aria-expanded={isOpen}
        >
          <Filter className="w-3.5 h-3.5 text-[#86bece]" />
          <span>Multi-Filter Controls</span>
          {activeCount > 0 && (
            <span className="px-2 py-0.5 bg-[#f0f0eb] text-[#060709] font-mono text-[10px] font-medium">
              {String(activeCount).padStart(2, '0')} ACTIVE
            </span>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#eceff3]/50 transition-transform duration-300 md:hidden ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-[#eceff3]/15 hover:border-[#86bece] font-mono text-[10px] uppercase tracking-[0.16em] text-[#eceff3]/70 hover:text-[#86bece] transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Filter Options Drawer */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-[#eceff3]/10 ${
          isOpen ? 'grid' : 'hidden md:grid'
        }`}
      >
        {/* Preferred Language */}
        <div className="space-y-1.5">
          <label className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#eceff3]/50 flex items-center gap-1.5">
            <Globe className="w-3 h-3 text-[#86bece]" />
            <span>Preferred Language</span>
          </label>
          <select
            value={selectedLanguage}
            onChange={(e) => onLanguageChange(e.target.value)}
            className={selectClasses}
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang} className="bg-[#060709]">
                {lang}
              </option>
            ))}
          </select>
        </div>

        {/* Streaming Platform */}
        <div className="space-y-1.5">
          <label className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#eceff3]/50 flex items-center gap-1.5">
            <Tv className="w-3 h-3 text-[#86bece]" />
            <span>Streaming Platform</span>
          </label>
          <select
            value={selectedPlatform}
            onChange={(e) => onPlatformChange(e.target.value)}
            className={selectClasses}
          >
            {PLATFORMS.map((plat) => (
              <option key={plat} value={plat} className="bg-[#060709]">
                {plat}
              </option>
            ))}
          </select>
        </div>

        {/* Content Type */}
        <div className="space-y-1.5">
          <label className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#eceff3]/50 flex items-center gap-1.5">
            <Film className="w-3 h-3 text-[#86bece]" />
            <span>Content Format</span>
          </label>
          <select
            value={selectedType}
            onChange={(e) => onTypeChange(e.target.value)}
            className={selectClasses}
          >
            {MEDIA_TYPES.map((type) => (
              <option key={type} value={type} className="bg-[#060709]">
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Genre Filter */}
        {onGenreChange && (
          <div className="space-y-1.5">
            <label className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#eceff3]/50 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#86bece]" />
              <span>Genre Focus</span>
            </label>
            <select
              value={selectedGenre}
              onChange={(e) => onGenreChange(e.target.value)}
              className={selectClasses}
            >
              {GENRES.map((g) => (
                <option key={g} value={g} className="bg-[#060709]">
                  {g}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Release Era */}
        {onEraChange && (
          <div className="space-y-1.5">
            <label className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#eceff3]/50 flex items-center gap-1.5">
              <Calendar className="w-3 h-3 text-[#86bece]" />
              <span>Release Era</span>
            </label>
            <select
              value={selectedEra}
              onChange={(e) => onEraChange(e.target.value)}
              className={selectClasses}
            >
              {ERAS.map((era) => (
                <option key={era} value={era} className="bg-[#060709]">
                  {era}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Min IMDb Rating */}
        {onMinRatingChange && (
          <div className="space-y-1.5">
            <label className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#eceff3]/50 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <span>Min IMDb Rating</span>
              </span>
              <span className="text-[#86bece]">{minRating > 0 ? `${minRating}+` : 'ANY'}</span>
            </label>
            <select
              value={minRating}
              onChange={(e) => onMinRatingChange(Number(e.target.value))}
              className={selectClasses}
            >
              <option value={0} className="bg-[#060709]">Any Rating</option>
              <option value={7.0} className="bg-[#060709]">7.0+ (Highly Rated)</option>
              <option value={8.0} className="bg-[#060709]">8.0+ (Acclaimed)</option>
              <option value={8.5} className="bg-[#060709]">8.5+ (Masterpieces)</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterBar;
