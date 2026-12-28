import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Search, X, ArrowUpRight, Menu } from 'lucide-react';
import {
  useCurtainNavigate,
  MagneticButton,
  CYBER_EASE,
} from './motion';

const NAV_LINKS = [
  { path: '/', label: 'Discover', index: '01', curtain: 'DISCOVER' },
  { path: '/recommendations', label: 'Recommendations', index: '02', curtain: 'RECOMMENDATIONS' },
  { path: '/favorites', label: 'Favorites', index: '03', curtain: 'FAVORITES' },
  { path: '/history', label: 'History', index: '04', curtain: 'HISTORY' },
  { path: '/about', label: 'About', index: '05', curtain: 'ABOUT' },
];

const Navbar = () => {
  const location = useLocation();
  const { navigateWithCurtain } = useCurtainNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleNavClick = (e, path, curtainLabel) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    navigateWithCurtain(path, { curtainLabel });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearchOpen(false);
    setIsMobileMenuOpen(false);
    navigateWithCurtain('/recommendations', {
      curtainLabel: 'RECOMMENDATIONS',
      state: { text: searchQuery.trim(), mode: 'Match My Mood' },
    });
    setSearchQuery('');
  };

  return (
    <>
      <nav
        aria-label="Main Navigation"
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'glass-nav py-3'
            : 'bg-gradient-to-b from-[#060709]/92 via-[#060709]/45 to-transparent py-5 border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Brand Logo with 3D diamond tilt */}
          <a
            href="/"
            onClick={(e) => handleNavClick(e, '/', 'DISCOVER')}
            className="flex items-center gap-3 group shrink-0 focus:outline-none"
            aria-label="MooDFlix AI Home"
          >
            <span className="relative w-8 h-8 flex items-center justify-center border border-[#eceff3]/20 group-hover:border-[#86bece] group-hover:shadow-glow-cyan-sm transition-all duration-300">
              <span className="w-2 h-2 bg-[#86bece] rotate-45 group-hover:rotate-[135deg] group-hover:scale-110 transition-transform duration-500" />
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg font-bold tracking-tight text-[#eceff3] flex items-center gap-1.5">
                MooDFlix
                <span className="font-mono text-[9px] px-1.5 py-0.5 border border-[#86bece]/50 text-[#86bece] tracking-[0.2em]">
                  AI
                </span>
              </span>
              <span className="font-mono text-[9px] text-[#eceff3]/45 uppercase tracking-[0.2em] mt-1 hidden sm:block">
                Cinema Emotion Engine
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links with 3D Hover Lift & Sliding #86bece Underline */}
          <div className="hidden lg:flex items-center gap-7 perspective-1000">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <motion.a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => handleNavClick(e, link.path, link.curtain)}
                  whileHover={
                    prefersReducedMotion
                      ? undefined
                      : { y: -1.5, rotateX: 10, transition: { duration: 0.2, ease: CYBER_EASE } }
                  }
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  style={{ transformPerspective: 500 }}
                  className={`relative py-2 flex items-center gap-1.5 text-xs font-medium tracking-wide transition-colors duration-200 ${
                    isActive
                      ? 'text-[#eceff3]'
                      : 'text-[#eceff3]/55 hover:text-[#eceff3]'
                  }`}
                >
                  <span className="font-mono text-[9px] text-[#86bece]/80">
                    {link.index}
                  </span>
                  <span>{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-underline"
                      transition={{ duration: 0.35, ease: CYBER_EASE }}
                      className="absolute left-0 right-0 -bottom-[1px] h-[1.5px] bg-[#86bece] shadow-glow-cyan-sm"
                    />
                  )}
                </motion.a>
              );
            })}
          </div>

          {/* Right Actions: Quick Search + Magnetic Inverted Pill CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3 perspective-1000">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <AnimatePresence mode="wait">
                {isSearchOpen ? (
                  <motion.div
                    key="search-open"
                    initial={{ opacity: 0, width: 42, rotateX: -12 }}
                    animate={{ opacity: 1, width: 224, rotateX: 0 }}
                    exit={{ opacity: 0, width: 42, rotateX: -12 }}
                    transition={{ duration: 0.28, ease: CYBER_EASE }}
                    style={{ transformOrigin: 'top center', transformPerspective: 700 }}
                    className="flex items-center gap-2 bg-[#0b0d12] border border-[#86bece]/50 rounded-full px-3.5 py-1.5 overflow-hidden shadow-[0_10px_28px_rgba(0,0,0,0.55),0_0_16px_rgba(134,190,206,0.16)]"
                  >
                    <Search className="w-3.5 h-3.5 text-[#86bece] shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Describe your mood..."
                      className="bg-transparent text-xs text-[#eceff3] placeholder-[#eceff3]/35 focus:outline-none w-full"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setIsSearchOpen(false)}
                      className="text-[#eceff3]/50 hover:text-[#eceff3] shrink-0"
                      aria-label="Close search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ) : (
                  <MagneticButton key="search-btn" className="rounded-full" strength={5}>
                    <button
                      type="button"
                      onClick={() => setIsSearchOpen(true)}
                      className="w-9 h-9 rounded-full border border-[#eceff3]/15 text-[#eceff3]/75 hover:text-[#86bece] hover:border-[#86bece]/60 flex items-center justify-center transition-colors duration-300"
                      title="Search mood or movie"
                      aria-label="Open search input"
                    >
                      <Search className="w-3.5 h-3.5" />
                    </button>
                  </MagneticButton>
                )}
              </AnimatePresence>
            </form>

            {/* Primary Magnetic Inverted Pill CTA */}
            <MagneticButton className="hidden sm:inline-flex rounded-full" strength={5}>
              <a
                href="/recommendations"
                onClick={(e) => handleNavClick(e, '/recommendations', 'RECOMMENDATIONS')}
                className="cyber-pill-cta inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium tracking-wide whitespace-nowrap"
              >
                <span>Analyze Mood</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </MagneticButton>

            {/* Mobile Menu Trigger */}
            <MagneticButton className="lg:hidden rounded-full" strength={4}>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((v) => !v)}
                className="w-9 h-9 rounded-full border border-[#eceff3]/15 text-[#eceff3]/80 hover:border-[#86bece] flex items-center justify-center transition-colors"
                aria-label="Toggle navigation menu"
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </MagneticButton>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Drawer with 3D Swing-Down Entrance */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, rotateX: -12, y: -10 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, rotateX: -12, y: -10 }}
            transition={{ duration: 0.32, ease: CYBER_EASE }}
            style={{ transformOrigin: 'top center', transformPerspective: 900 }}
            className="fixed inset-x-0 top-[68px] z-30 lg:hidden bg-[#060709]/96 backdrop-blur-xl border-b border-[#eceff3]/12 px-6 py-6 space-y-2 shadow-2xl"
          >
            {NAV_LINKS.map((link, idx) => {
              const isActive = location.pathname === link.path;
              return (
                <motion.a
                  key={link.path}
                  href={link.path}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.25, ease: CYBER_EASE }}
                  onClick={(e) => handleNavClick(e, link.path, link.curtain)}
                  className={`flex items-center justify-between py-3 border-b border-[#eceff3]/[0.08] font-display text-lg font-medium transition-colors ${
                    isActive ? 'text-[#86bece]' : 'text-[#eceff3]/80'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[#86bece]/70">{link.index}</span>
                    <span>{link.label}</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 opacity-50" />
                </motion.a>
              );
            })}

            <div className="pt-4">
              <a
                href="/recommendations"
                onClick={(e) => handleNavClick(e, '/recommendations', 'RECOMMENDATIONS')}
                className="cyber-pill-cta w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-medium"
              >
                <span>Analyze Mood</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
