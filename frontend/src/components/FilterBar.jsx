import React, { useState } from 'react';
import { Filter, Globe, Tv, Film, ChevronDown, RefreshCw, Star, Calendar, Sparkles } from 'lucide-react';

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
  onResetFilters
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const activeCount = [
    selectedLanguage !== "Any Language",
    selectedPlatform !== "Any Platform",
    selectedType !== "All Types",
    selectedGenre !== "All Genres",
    selectedEra !== "All Eras",
    minRating > 0
  ].filter(Boolean).length;

  return (
    <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 shadow-xl backdrop-blur-md space-y-3">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-white transition-colors"
          aria-expanded={isOpen}
        >
          <Filter className="w-4 h-4 text-red-500" />
          <span>Personalization & Multi-Filter Controls</span>
          {activeCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold shadow-md">
              {activeCount} Active
            </span>
          )}
          <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {activeCount > 0 && (
          <button
            onClick={onResetFilters}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700 text-[11px] font-bold text-zinc-300 hover:text-red-400 transition-all shadow-sm"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset All Filters</span>
          </button>
        )}
      </div>

      {/* Filter Options Drawer */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-3 border-t border-zinc-800/80 transition-all duration-300 ${isOpen ? 'block' : 'hidden md:grid'}`}>
        {/* Preferred Language */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-zinc-400 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-red-500" />
            <span>Preferred Language</span>
          </label>
          <select
            value={selectedLanguage}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500 transition-colors cursor-pointer"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>

        {/* Streaming Platform */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-zinc-400 flex items-center gap-1.5">
            <Tv className="w-3.5 h-3.5 text-purple-400" />
            <span>Streaming Platform</span>
          </label>
          <select
            value={selectedPlatform}
            onChange={(e) => onPlatformChange(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500 transition-colors cursor-pointer"
          >
            {PLATFORMS.map((plat) => (
              <option key={plat} value={plat}>{plat}</option>
            ))}
          </select>
        </div>

        {/* Content Type */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-zinc-400 flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5 text-blue-400" />
            <span>Content Format</span>
          </label>
          <select
            value={selectedType}
            onChange={(e) => onTypeChange(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500 transition-colors cursor-pointer"
          >
            {MEDIA_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* Genre Filter */}
        {onGenreChange && (
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
              <span>Specific Genre Focus</span>
            </label>
            <select
              value={selectedGenre}
              onChange={(e) => onGenreChange(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500 transition-colors cursor-pointer"
            >
              {GENRES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        )}

        {/* Release Era */}
        {onEraChange && (
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-zinc-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <span>Release Era</span>
            </label>
            <select
              value={selectedEra}
              onChange={(e) => onEraChange(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500 transition-colors cursor-pointer"
            >
              {ERAS.map((era) => (
                <option key={era} value={era}>{era}</option>
              ))}
            </select>
          </div>
        )}

        {/* Min IMDb Rating */}
        {onMinRatingChange && (
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-zinc-400 flex items-center gap-1.5 justify-between">
              <span className="flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>Min IMDb Rating</span>
              </span>
              <span className="text-amber-400 text-xs font-bold">{minRating > 0 ? `${minRating}+` : 'Any'}</span>
            </label>
            <select
              value={minRating}
              onChange={(e) => onMinRatingChange(Number(e.target.value))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500 transition-colors cursor-pointer"
            >
              <option value={0}>Any Rating</option>
              <option value={7.0}>7.0+ (Highly Rated)</option>
              <option value={8.0}>8.0+ (Acclaimed)</option>
              <option value={8.5}>8.5+ (Masterpieces)</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterBar;
