import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Film, ExternalLink, VideoOff, AlertTriangle } from 'lucide-react';

/**
 * Production-quality Trailer Modal Component.
 * - Extracts YouTube video keys and plays inside React iframe modal.
 * - If embedding fails or is restricted, displays a clean inline fallback with a direct "Watch on YouTube" button.
 * - If no trailer key exists, displays "No official trailer available." without launching search pages.
 */
const TrailerModal = ({ isOpen, onClose, trailerUrl, title }) => {
  const [embedFailed, setEmbedFailed] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setEmbedFailed(false);
    }
  }, [isOpen, trailerUrl]);

  const { videoId, embedUrl, watchUrl, hasTrailer } = useMemo(() => {
    if (!trailerUrl || typeof trailerUrl !== 'string') {
      return { videoId: null, embedUrl: '', watchUrl: '', hasTrailer: false };
    }

    const url = trailerUrl.trim();

    // Ignore search query URLs entirely
    if (url.includes('search_query=') || url.includes('/results?')) {
      return { videoId: null, embedUrl: '', watchUrl: '', hasTrailer: false };
    }

    let parsedId = null;
    if (url.includes('youtube.com/embed/')) {
      parsedId = url.split('youtube.com/embed/')[1].split(/[?&]/)[0];
    } else if (url.includes('watch?v=')) {
      parsedId = url.split('watch?v=')[1].split('&')[0];
    } else if (url.includes('youtu.be/')) {
      parsedId = url.split('youtu.be/')[1].split(/[?&]/)[0];
    } else if (/^[\w-]{6,}$/.test(url)) {
      parsedId = url;
    }

    if (parsedId && /^[\w-]{6,}$/.test(parsedId)) {
      return {
        videoId: parsedId,
        embedUrl: `https://www.youtube.com/embed/${parsedId}?autoplay=1&rel=0`,
        watchUrl: `https://www.youtube.com/watch?v=${parsedId}`,
        hasTrailer: true,
      };
    }

    return { videoId: null, embedUrl: '', watchUrl: '', hasTrailer: false };
  }, [trailerUrl]);

  if (!isOpen) return null;

  const handleOpenDirectWatch = () => {
    if (watchUrl) {
      window.open(watchUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          className="relative w-full max-w-4xl bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-zinc-950/90">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-red-600/20 text-red-500 border border-red-500/30">
                <Film className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white tracking-wide line-clamp-1">
                  {title || 'Movie Trailer'}
                </h3>
                <span className="text-[11px] font-semibold text-zinc-400">
                  {hasTrailer ? 'Official YouTube Video' : 'Trailer Status'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {hasTrailer && watchUrl && (
                <button
                  onClick={handleOpenDirectWatch}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-zinc-200 hover:text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/80 transition-colors shadow-sm"
                  title="Open direct video on YouTube"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-red-400" />
                  <span>YouTube</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                title="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="relative aspect-video bg-zinc-950 w-full flex items-center justify-center overflow-hidden">
            {hasTrailer && !embedFailed ? (
              <>
                <iframe
                  src={embedUrl}
                  title={`${title} Trailer`}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  onError={() => setEmbedFailed(true)}
                />
                <button
                  onClick={() => setEmbedFailed(true)}
                  className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur-md border border-white/20 text-[11px] font-bold text-zinc-300 hover:text-white hover:bg-red-600/90 transition-colors shadow-lg"
                >
                  Player blocked? Watch on YouTube
                </button>
              </>
            ) : hasTrailer && embedFailed ? (
              <div className="flex flex-col items-center justify-center text-center p-6 space-y-4 max-w-md">
                <div className="p-4 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <AlertTriangle className="w-10 h-10" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-bold text-white">Embedding Restricted</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    YouTube restricts inline playback for this official trailer. You can watch it directly on YouTube.
                  </p>
                </div>
                <button
                  onClick={handleOpenDirectWatch}
                  className="px-6 py-2.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-red-600/40 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Watch on YouTube</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-6 space-y-4 max-w-md">
                <div className="p-4 rounded-full bg-zinc-800/80 text-zinc-400 border border-zinc-700/60">
                  <VideoOff className="w-10 h-10" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-bold text-white">No official trailer available.</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    An official trailer or teaser is currently not listed for this title on TMDB.
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="px-5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold transition-colors border border-zinc-700"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default TrailerModal;
