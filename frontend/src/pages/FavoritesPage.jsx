import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Search, Film } from 'lucide-react';
import { getFavorites, removeFavorite } from '../services/api';
import MovieCard from '../components/MovieCard';
import SkeletonCard from '../components/SkeletonCard';
import MovieDetailsModal from '../components/MovieDetailsModal';
import TrailerModal from '../components/TrailerModal';
import { useToast } from '../context/ToastContext';
import {
  ScrambleText,
  Tilt3DCard,
  CYBER_EASE,
  MOTION_3D,
} from '../components/motion';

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
      console.error('Error loading favorites:', err);
      addToast('Failed to fetch favorites.', 'error');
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
      addToast('Removed from favorites.', 'info');
    } catch {
      addToast('Failed to remove favorite.', 'error');
    }
  };

  const filtered = favorites.filter((fav) => {
    if (!fav.movie) return false;
    return (
      fav.movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fav.movie.overview.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#eceff3]/12 pb-6">
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#86bece] flex items-center gap-2">
            <Heart className="w-3 h-3 text-[#E50914] fill-[#E50914]" />
            <span>03 / Saved Collection</span>
          </div>
          <ScrambleText
            as="h1"
            text="My Saved Watchlist"
            className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#eceff3]"
          />
          <p className="text-sm text-[#eceff3]/55">
            Persisted in SQLite database — your handpicked emotional cinema watchlist.
          </p>
        </div>

        {/* Search Input with rim light */}
        <div className="rim-light-frame relative w-full md:w-80 rounded-full">
          <Search className="w-3.5 h-3.5 text-[#86bece] absolute left-4 top-1/2 -translate-y-1/2 z-10" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter saved watchlist..."
            className="w-full bg-[#0b0d12] border border-[#eceff3]/15 focus:border-[#86bece] rounded-full pl-10 pr-4 py-2.5 text-xs text-[#eceff3] placeholder-[#eceff3]/35 focus:outline-none transition-colors"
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
          initial={{ opacity: 0, y: 20, rotateX: -10 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.48, ease: CYBER_EASE }}
          style={{ transformPerspective: 1000 }}
          className="max-w-md mx-auto"
        >
          <Tilt3DCard
            maxTilt={MOTION_3D.subtleMaxTilt}
            innerClassName="text-center py-20 px-6 glass-panel space-y-4"
          >
            <div
              style={{ transform: 'translateZ(26px)' }}
              className="w-14 h-14 border border-[#eceff3]/15 text-[#86bece] flex items-center justify-center mx-auto"
            >
              <Film className="w-6 h-6" />
            </div>
            <h3
              style={{ transform: 'translateZ(22px)' }}
              className="font-display text-xl font-bold text-[#eceff3]"
            >
              No Favorites Saved Yet
            </h3>
            <p
              style={{ transform: 'translateZ(16px)' }}
              className="text-xs text-[#eceff3]/55 leading-relaxed"
            >
              Click the heart icon on any movie recommendation card to save it to your personal watchlist.
            </p>
          </Tilt3DCard>
        </motion.div>
      )}

      {/* Favorites Grid with Staggered 3D Cascade Reveal */}
      {!loading && favorites.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 perspective-1200">
          {filtered.map((fav, idx) => (
            <motion.div
              key={fav.id}
              initial={{ opacity: 0, y: 24, rotateY: -12 }}
              whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.5, delay: Math.min(idx * 0.05, 0.25), ease: CYBER_EASE }}
              className="flex flex-col h-full"
            >
              <MovieCard
                movie={fav.movie}
                isFavorite={true}
                onToggleFavorite={() => handleRemove(fav.movie_id)}
                onSelectMovie={(movie) => setSelectedMovieForDetails(movie)}
                onWatchTrailer={(movie) => setSelectedMovieForTrailer(movie)}
              />
            </motion.div>
          ))}
        </div>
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
