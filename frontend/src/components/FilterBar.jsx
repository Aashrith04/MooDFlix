import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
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
 * 3D perspective unfolding filter dropdown rendered into document.body via createPortal
 * with solid opaque obsidian surface so it never clips or renders behind sibling cards.
 */
const FilterSelect3D = ({
  icon: Icon,
  iconClass = 'text-[#86bece]',
  label,
  valueLabel,
  options,
  selectedValue,
  onSelect,
}) => {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 240, maxHeight: 260, openUp: false });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const preferredHeight = Math.min(264, options.length * 38 + 16);
    const openUp = spaceBelow < Math.min(180, preferredHeight) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(264, openUp ? spaceAbove : spaceBelow));

    setMenuPos({
      top: openUp ? rect.top - 8 : rect.bottom + 8,
      left: Math.max(12, Math.min(rect.left, window.innerWidth - rect.width - 12)),
      width: rect.width,
      maxHeight,
      openUp,
    });
  }, [options.length]);

  useEffect(() => {
    if (!open) return undefined;
    updatePosition();

    const handleClickOutside = (e) => {
      const clickedTrigger = triggerRef.current && triggerRef.current.contains(e.target);
      const clickedMenu = menuRef.current && menuRef.current.contains(e.target);
      if (!clickedTrigger && !clickedMenu) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleReposition = () => updatePosition();

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [open, updatePosition]);

  const isFiltered = options[0]?.value !== selectedValue;

  return (
    <div className="relative space-y-1.5">
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#eceff3]/55 flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Icon className={`w-3 h-3 shrink-0 ${iconClass}`} />
          <span>{label}</span>
        </span>
        {isFiltered && <span className="w-1.5 h-1.5 rounded-full bg-[#86bece]" />}
      </span>

      <div ref={triggerRef}>
        <KineticOptionPill
          active={open || isFiltered}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={`${label}: ${valueLabel}`}
          contentClassName="flex items-center justify-between gap-2"
          className={`w-full px-3.5 py-2.5 border text-xs transition-colors ${
            open
              ? 'bg-[#0b0d11] border-[#86bece] text-[#eceff3]'
              : isFiltered
              ? 'bg-[#0d1920] border-[#86bece]/60 text-[#eceff3]'
              : 'bg-[#060709] border-[#eceff3]/14 text-[#eceff3]/85 hover:border-[#86bece]/60'
          }`}
        >
          <span className="truncate">{valueLabel}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#86bece] shrink-0 transition-transform duration-300 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </KineticOptionPill>
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={menuRef}
                role="listbox"
                aria-label={label}
                initial={{ opacity: 0, rotateX: menuPos.openUp ? 10 : -10, scale: 0.96, y: menuPos.openUp ? 6 : -6 }}
                animate={{ opacity: 1, rotateX: 0, scale: 1, y: 0 }}
                exit={{ opacity: 0, rotateX: menuPos.openUp ? 10 : -10, scale: 0.96, y: menuPos.openUp ? 6 : -6 }}
                transition={{ duration: 0.22, ease: CYBER_EASE }}
                style={{
                  position: 'fixed',
                  top: menuPos.openUp ? 'auto' : `${menuPos.top}px`,
                  bottom: menuPos.openUp ? `${window.innerHeight - menuPos.top}px` : 'auto',
                  left: `${menuPos.left}px`,
                  width: `${menuPos.width}px`,
                  maxHeight: `${menuPos.maxHeight}px`,
                  transformOrigin: menuPos.openUp ? 'bottom center' : 'top center',
                  transformPerspective: 800,
                }}
                className="z-[9999] bg-[#0b0d11] border border-[#86bece]/40 shadow-[0_24px_60px_rgba(0,0,0,0.9),0_0_0_1px_rgba(6,7,9,0.9)] p-2 overflow-y-auto space-y-1"
              >
                {options.map((opt) => {
                  const isSelected = opt.value === selectedValue;
                  return (
                    <KineticOptionPill
                      key={String(opt.value)}
                      active={isSelected}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onSelect(opt.value);
                        setOpen(false);
                      }}
                      contentClassName="flex items-center justify-between gap-2"
                      className={`w-full px-3 py-2 text-xs text-left transition-colors ${
                        isSelected
                          ? 'bg-[#f0f0eb] text-[#060709] font-medium'
                          : 'bg-[#0b0d11] text-[#eceff3]/85 hover:bg-[#142029] hover:text-[#eceff3]'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isSelected && <Check className="w-3 h-3 shrink-0" />}
                    </KineticOptionPill>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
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
  showReticles = true,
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
    <div className="relative z-40 overflow-visible bg-[#0b0d11] border border-[#eceff3]/12 p-4 sm:p-5 space-y-4">
      {showReticles && <CrosshairReticles size="xs" active={activeCount > 0} />}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#eceff3]/85 hover:text-[#eceff3] transition-colors py-1"
        >
          <Filter className="w-3.5 h-3.5 text-[#86bece] shrink-0" />
          <span>Multi-Filter Controls</span>
          {activeCount > 0 && (
            <span className="ml-1 px-2 py-0.5 bg-[#f0f0eb] text-[#060709] font-mono text-[10px] font-medium">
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
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-[#eceff3]/10 overflow-visible ${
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
