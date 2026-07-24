import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Film, Heart, History, Sparkles, Info, Clapperboard } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { path: '/', label: 'Home', icon: Clapperboard },
    { path: '/recommendations', label: 'Recommendations', icon: Sparkles },
    { path: '/favorites', label: 'Favorites', icon: Heart },
    { path: '/history', label: 'Mood History', icon: History },
    { path: '/about', label: 'About AI', icon: Info },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? 'glass-nav py-3 shadow-2xl' : 'bg-gradient-to-b from-black/80 to-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-pink-600 flex items-center justify-center shadow-lg shadow-red-600/30 group-hover:scale-105 transition-transform duration-300">
            <Film className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tight text-white flex items-center gap-1">
              MOOD<span className="text-red-600">FLIX</span>
              <span className="text-xs px-1.5 py-0.5 rounded bg-red-600/20 text-red-400 font-bold border border-red-500/30">AI</span>
            </span>
            <span className="text-[10px] text-gray-400 uppercase tracking-widest -mt-1 font-semibold">Emotion Movie Finder</span>
          </div>
        </Link>

        {/* Navigation Items */}
        <div className="hidden md:flex items-center gap-1 bg-zinc-900/60 p-1.5 rounded-full border border-white/10 backdrop-blur-md">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/40 font-semibold'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Mobile menu link indicator */}
        <div className="md:hidden flex items-center gap-3">
          <Link
            to="/recommendations"
            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-red-600/40"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Mood</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
