import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Filter, Globe, Tv, Film, ChevronDown, RefreshCw, Star, Calendar, Sparkles, Check,
} from 'lucide-react';
import {
  CrosshairReticles,
  KineticOptionPill,
  MagneticButton,
  CYBER_EASE,
} from './motion';

export const LANGUAGES = [
  'Any Language', 'English', 'Telugu', 'Hindi', 'Tamil', 'Malayalam',
  'Kannada', 'Marathi', 'Bengali', 'Punjabi', 'Korean', 'Japanese', 'Spanish', 'French',
];

export const PLATFORMS = [
  'Any Platform', 'Netflix', 'Prime Video', 'Disney+ Hotstar', 'JioHotstar',
  'SonyLIV', 'ZEE5', 'Aha', 'Sun NXT', 'Apple TV+', 'Hulu', 'Max', 'Theatrical',
];

export const MEDIA_TYPES = [
  'All Types', 'Movie', 'TV Series', 'Anime', 'Documentary', 'Short Film',
];

export const GENRES = [
  'All Genres', 'Action', 'Adventure', 'Animation', 'Comedy', 'Crime',
  'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Science Fiction', 'Thriller',
];

export const ERAS = [
  'All Eras', '2020s (Recent)', '2010s', '2000s', '1990s & Classic',
];

const RATING_OPTIONS = [
  { value: 0, label: 'Any Rating' },
  { value: 7.0, label: '7.0+ (Highly Rated)' },
  { value: 8.0, label: '8.0+ (Acclaimed)' },
  { value: 8.5, label: '8.5+ (Masterpieces)' },
];

/**
 * 3D perspective unfolding filter dropdown populated with KineticOptionPills.
 */
const FilterSelect3D = ({ icon: Icon, iconClass = 'text-[#86bece]', label, valueLabel, options, selectedValue, onSelect }) => {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const isFiltered = options[0]?.value !== selectedValue;

  return (
    <div ref={wrapperRef} className={`relative space-y-1.5 ${open ? 'z-30' : 'z-10'}`}>
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#eceff3]/50 flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Icon className={`w-3 h-3 ${iconClass}`} />
          <span>{label}</span>
        </span>
        {isFiltered && <span className="w-1.5 h-1.5 rounded-full bg-[#86bece]" />}
      </span>

      <KineticOptionPill
        active={open || isFiltered}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`${label}: ${valueLabel}`}
        className={`w-full px-3.5 py-2.5 border text-xs transition-colors flex items-center justify-between ${
          open
            ? 'bg-[#0b0d12] border-[#86bece] text-[#eceff3]'
            : isFiltered
            ? 'bg-[#86bece]/10 border-[#86bece]/50 text-[#eceff3]'
            : 'bg-[#060709] border-[#eceff3]/12 text-[#eceff3]/80 hover:border-[#86bece]/50'
        }`}
      >
        <span className="w-full flex items-center justify-between gap-2">
          <span className="truncate">{valueLabel}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#86bece] shrink-0 transition-transform duration-300 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </span>
      </KineticOptionPill>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, rotateX: -12, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, rotateX: 0, scale: 1, y: 0 }}
            exit={{ opacity: 0, rotateX: -10, scale: 0.96, y: -4 }}
            transition={{ duration: 0.24, ease: CYBER_EASE }}
            style={{ transformOrigin: 'top center', transformPerspective: 800 }}
            className="absolute left-0 right-0 top-full mt-2 bg-[#080a0f]/96 backdrop-blur-xl border border-[#86bece]/40 shadow-[0_22px_48px_rgba(0,0,0,0.75)] p-2 max-h-60 overflow-y-auto scrollbar-none space-y-1"
          >
            {options.map((opt) => {
              const isSelected = opt.value === selectedValue;
              return (
                <KineticOptionPill
                  key={String(opt.value)}
                  active={isSelected}
                  onClick={() => {
                    onSelect(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-xs text-left transition-colors ${
                    isSelected
                      ? 'bg-[#f0f0eb] text-[#060709] font-medium'
                      : 'text-[#eceff3]/75 hover:bg-[#86bece]/12 hover:text-[#eceff3]'
                  }`}
                >
                  <span className="w-full flex items-center justify-between gap-2">
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="w-3 h-3 shrink-0" />}
                  </span>
                </KineticOptionPill>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FilterBar = ({
  selectedLanguage,
  onLanguageChange,
  selectedPlatform,
  onPlatformChange,
  selectedType,
  onTypeChange,
  selectedGenre = 'All Genres',
  onGenreChange,
  selectedEra = 'All Eras',
  onEraChange,
  minRating = 0,
  onMinRatingChange,
  onResetFilters,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const activeCount = [
    selectedLanguage !== 'Any Language',
    selectedPlatform !== 'Any Platform',
    selectedType !== 'All Types',
    selectedGenre !== 'All Genres',
    selectedEra !== 'All Eras',
    minRating > 0,
  ].filter(Boolean).length;

  const currentRatingLabel =
    RATING_OPTIONS.find((r) => r.value === minRating)?.label || 'Any Rating';

  return (
    <div className="relative bg-[#0b0d12]/80 border border-[#eceff3]/12 p-4 sm:p-5 backdrop-blur-md space-y-4">
      <CrosshairReticles size="xs" active={activeCount > 0} />

      <div className="flex items-center justify-between gap-3">
        <KineticOptionPill
          active={activeCount > 0}
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="px-2.5 py-1.5 border border-transparent hover:border-[#eceff3]/15 font-mono text-[11px] uppercase tracking-[0.2em] text-[#eceff3]/80 hover:text-[#eceff3]"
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
        </KineticOptionPill>

        {activeCount > 0 && (
          <MagneticButton strength={4} sheen={false}>
            <button
              type="button"
              onClick={onResetFilters}
              className="cyber-pill-cta flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-[0.16em]"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </MagneticButton>
        )}
      </div>

      {/* Filter Options Grid */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-[#eceff3]/10 perspective-1000 ${
          isOpen ? 'grid' : 'hidden md:grid'
        }`}
      >
        <FilterSelect3D
          icon={Globe}
          label="Preferred Language"
          valueLabel={selectedLanguage}
          selectedValue={selectedLanguage}
          options={LANGUAGES.map((l) => ({ value: l, label: l }))}
          onSelect={onLanguageChange}
        />

        <FilterSelect3D
          icon={Tv}
          label="Streaming Platform"
          valueLabel={selectedPlatform}
          selectedValue={selectedPlatform}
          options={PLATFORMS.map((p) => ({ value: p, label: p }))}
          onSelect={onPlatformChange}
        />

        <FilterSelect3D
          icon={Film}
          label="Content Format"
          valueLabel={selectedType}
          selectedValue={selectedType}
          options={MEDIA_TYPES.map((t) => ({ value: t, label: t }))}
          onSelect={onTypeChange}
        />

        {onGenreChange && (
          <FilterSelect3D
            icon={Sparkles}
            label="Genre Focus"
            valueLabel={selectedGenre}
            selectedValue={selectedGenre}
            options={GENRES.map((g) => ({ value: g, label: g }))}
            onSelect={onGenreChange}
          />
        )}

        {onEraChange && (
          <FilterSelect3D
            icon={Calendar}
            label="Release Era"
            valueLabel={selectedEra}
            selectedValue={selectedEra}
            options={ERAS.map((era) => ({ value: era, label: era }))}
            onSelect={onEraChange}
          />
        )}

        {onMinRatingChange && (
          <FilterSelect3D
            icon={Star}
            iconClass="text-amber-400 fill-amber-400"
            label="Min IMDb Rating"
            valueLabel={currentRatingLabel}
            selectedValue={minRating}
            options={RATING_OPTIONS}
            onSelect={onMinRatingChange}
          />
        )}
      </div>
    </div>
  );
};

export default FilterBar;
