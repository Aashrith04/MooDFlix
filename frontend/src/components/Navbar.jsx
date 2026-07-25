import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Film, Heart, History, Sparkles, Info, Clapperboard, Search, X } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate('/recommendations', {
      state: { text: searchQuery.trim(), mode: 'Match My Mood' },
    });
    setIsSearchOpen(false);
  };

  const navLinks = [
    { path: '/', label: 'Home', icon: Clapperboard },
    { path: '/recommendations', label: 'Recommendations', icon: Sparkles },
    { path: '/favorites', label: 'Favorites', icon: Heart },
    { path: '/history', label: 'Mood History', icon: History },
    { path: '/about', label: 'About AI', icon: Info },
  ];

  return (
    <nav
      aria-label="Main Navigation"
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? 'glass-nav py-3 shadow-2xl' : 'bg-gradient-to-b from-black/90 via-black/40 to-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0" aria-label="MoodFlix AI Home">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-600 flex items-center justify-center shadow-lg shadow-red-600/30 group-hover:scale-105 transition-transform duration-300">
            <Film className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tight text-white flex items-center gap-1.5 leading-none">
              MOOD<span className="text-red-600">FLIX</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-600/20 text-red-400 font-extrabold border border-red-500/30">AI</span>
            </span>
            <span className="text-[10px] text-zinc-400 uppercase tracking-widest mt-0.5 font-bold">Cinema Emotion Recommender</span>
          </div>
        </Link>

        {/* Navigation Items */}
        <div className="hidden lg:flex items-center gap-1 bg-zinc-900/80 p-1.5 rounded-full border border-white/10 backdrop-blur-md shadow-inner">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-200 ${
                  isActive
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                    : 'text-zinc-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Quick Search & Actions */}
        <div className="flex items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            {isSearchOpen ? (
              <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-700 rounded-full px-3 py-1.5 shadow-lg">
                <Search className="w-3.5 h-3.5 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ask for mood or movie..."
                  className="bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none w-36 sm:w-48"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="p-1 rounded-full text-zinc-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="p-2 rounded-full bg-zinc-900/80 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                title="Search mood or movie"
                aria-label="Open search input"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
          </form>

          {/* Mobile indicator button */}
          <div className="lg:hidden">
            <Link
              to="/recommendations"
              className="px-3.5 py-2 rounded-full bg-red-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-red-600/30"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Recommendations</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
