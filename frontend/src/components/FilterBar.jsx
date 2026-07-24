import React, { useState } from 'react';
import { Filter, Globe, Tv, Film, ChevronDown, RefreshCw } from 'lucide-react';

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

const FilterBar = ({
  selectedLanguage,
  onLanguageChange,
  selectedPlatform,
  onPlatformChange,
  selectedType,
  onTypeChange,
  onResetFilters
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const hasActiveFilters =
    selectedLanguage !== "Any Language" ||
    selectedPlatform !== "Any Platform" ||
    selectedType !== "All Types";

  return (
    <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-white transition-colors"
        >
          <Filter className="w-4 h-4 text-red-500" />
          <span>Personalization & Filters</span>
          {hasActiveFilters && (
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          )}
          <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="flex items-center gap-1 text-[11px] font-semibold text-zinc-400 hover:text-red-400 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Filter Options Drawer */}
      <div className={`grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 transition-all duration-300 ${isOpen ? 'block' : 'hidden md:grid'}`}>
        {/* Language Filter */}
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

        {/* Streaming Platform Filter */}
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

        {/* Content Type Filter */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-zinc-400 flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5 text-blue-400" />
            <span>Content Type</span>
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
      </div>
    </div>
  );
};

export default FilterBar;
