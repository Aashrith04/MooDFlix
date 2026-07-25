import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Search, Film, Sparkles } from 'lucide-react';
import { getFavorites, removeFavorite } from '../services/api';
import MovieCard from '../components/MovieCard';
import SkeletonCard from '../components/SkeletonCard';
import MovieDetailsModal from '../components/MovieDetailsModal';
import TrailerModal from '../components/TrailerModal';
import { useToast } from '../context/ToastContext';

const FavoritesPage = () => {
  const { addToast } = useToast();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedMovieForDetails, setSelectedMovieForDetails] = useState(null);
  const [selectedMovieForTrailer, setSelectedMovieForTrailer] = useState(null);

  const fetchFavs = async () => {
    setLoading(true);
    try {
      const data = await getFavorites();
      setFavorites(data);
    } catch (err) {
      console.error("Error loading favorites:", err);
      addToast("Failed to fetch favorites.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavs();
  }, []);

  const handleRemove = async (movieId) => {
    try {
      await removeFavorite(movieId);
      setFavorites((prev) => prev.filter((item) => item.movie_id !== movieId));
      addToast("Removed from favorites.", "info");
    } catch (err) {
      addToast("Failed to remove favorite.", "error");
    }
  };

  const filtered = favorites.filter((fav) => {
    if (!fav.movie) return false;
    return fav.movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fav.movie.overview.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Heart className="w-8 h-8 text-red-500 fill-red-500" />
            <span>My Saved Watchlist</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Persisted in SQLite database — your handpicked emotional watchlist.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved watchlist..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500 transition-colors"
          />
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && favorites.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20 px-4 glass-panel rounded-3xl max-w-md mx-auto space-y-4 border border-zinc-800 shadow-2xl"
        >
          <div className="w-16 h-16 rounded-full bg-red-600/10 border border-red-500/20 text-red-500 flex items-center justify-center mx-auto">
            <Film className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white">No Favorites Saved Yet</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Click the heart icon on any movie recommendation card to add it to your personal watchlist!
          </p>
        </motion.div>
      )}

      {/* Favorites Grid */}
      {!loading && favorites.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {filtered.map((fav) => (
            <MovieCard
              key={fav.id}
              movie={fav.movie}
              isFavorite={true}
              onToggleFavorite={() => handleRemove(fav.movie_id)}
              onSelectMovie={(movie) => setSelectedMovieForDetails(movie)}
              onWatchTrailer={(movie) => setSelectedMovieForTrailer(movie)}
            />
          ))}
        </motion.div>
      )}

      {/* Full Movie Details Modal */}
      <MovieDetailsModal
        isOpen={Boolean(selectedMovieForDetails)}
        onClose={() => setSelectedMovieForDetails(null)}
        movie={selectedMovieForDetails}
        isFavorite={true}
        onToggleFavorite={(id) => {
          handleRemove(id);
          setSelectedMovieForDetails(null);
        }}
        onWatchTrailer={(movie) => {
          setSelectedMovieForDetails(null);
          setSelectedMovieForTrailer(movie);
        }}
      />

      {/* Standalone Trailer Modal */}
      {selectedMovieForTrailer && (
        <TrailerModal
          isOpen={Boolean(selectedMovieForTrailer)}
          onClose={() => setSelectedMovieForTrailer(null)}
          trailerUrl={selectedMovieForTrailer.trailer_url}
          title={selectedMovieForTrailer.title}
        />
      )}
    </div>
  );
};

export default FavoritesPage;
