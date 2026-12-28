import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Film, ExternalLink, VideoOff, AlertTriangle } from 'lucide-react';
import { CrosshairReticles, MagneticButton, CYBER_EASE } from './motion';

const TrailerModal = ({ isOpen, onClose, trailerUrl, title }) => {
  const [embedFailed, setEmbedFailed] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setEmbedFailed(false);
    }
  }, [isOpen, trailerUrl]);

  const { embedUrl, watchUrl, hasTrailer } = useMemo(() => {
    if (!trailerUrl || typeof trailerUrl !== 'string') {
      return { embedUrl: '', watchUrl: '', hasTrailer: false };
    }

    const url = trailerUrl.trim();
    if (url.includes('search_query=') || url.includes('/results?')) {
      return { embedUrl: '', watchUrl: '', hasTrailer: false };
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
        embedUrl: `https://www.youtube.com/embed/${parsedId}?autoplay=1&rel=0`,
        watchUrl: `https://www.youtube.com/watch?v=${parsedId}`,
        hasTrailer: true,
      };
    }

    return { embedUrl: '', watchUrl: '', hasTrailer: false };
  }, [trailerUrl]);

  if (!isOpen) return null;

  const handleOpenDirectWatch = () => {
    if (watchUrl) {
      window.open(watchUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <AnimatePresence>
      <div
        style={{ perspective: '1200px' }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#060709]/88 backdrop-blur-lg"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotateX: 10, z: -60 }}
          animate={{ opacity: 1, scale: 1, rotateX: 0, z: 0 }}
          exit={{ opacity: 0, scale: 0.9, rotateX: 10, z: -60 }}
          transition={{ duration: 0.36, ease: CYBER_EASE }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative w-full max-w-4xl bg-[#0b0d12] border border-[#eceff3]/15 overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.85)] flex flex-col"
        >
          <CrosshairReticles active />

          {/* Modal Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#eceff3]/12 bg-[#060709]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 border border-[#86bece]/40 text-[#86bece]">
                <Film className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold text-[#eceff3] truncate">
                  {title || 'Movie Trailer'}
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#eceff3]/45">
                  {hasTrailer ? 'Official YouTube Stream' : 'Trailer Status'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {hasTrailer && watchUrl && (
                <MagneticButton className="rounded-full" strength={4}>
                  <button
                    type="button"
                    onClick={handleOpenDirectWatch}
                    className="cyber-pill-cta flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium"
                    title="Open direct video on YouTube"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>YouTube</span>
                  </button>
                </MagneticButton>
              )}
              <MagneticButton className="rounded-full" strength={4}>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-full text-[#eceff3]/60 hover:text-[#eceff3] hover:bg-[#eceff3]/10 transition-colors"
                  title="Close modal"
                  aria-label="Close trailer modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </MagneticButton>
            </div>
          </div>

          {/* Modal Body */}
          <div className="relative aspect-video bg-[#060709] w-full flex items-center justify-center overflow-hidden">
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
                  type="button"
                  onClick={() => setEmbedFailed(true)}
                  className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-[#060709]/85 backdrop-blur-md border border-[#eceff3]/20 font-mono text-[10px] uppercase tracking-[0.12em] text-[#eceff3]/75 hover:border-[#86bece] hover:text-[#86bece] transition-colors"
                >
                  Player blocked? Open YouTube
                </button>
              </>
            ) : hasTrailer && embedFailed ? (
              <div className="flex flex-col items-center justify-center text-center p-6 space-y-4 max-w-md">
                <div className="p-4 border border-amber-400/35 text-amber-300">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-display text-lg font-bold text-[#eceff3]">
                    Embedding Restricted
                  </h4>
                  <p className="text-xs text-[#eceff3]/55 leading-relaxed">
                    YouTube restricts inline playback for this official trailer. You can watch it directly on YouTube.
                  </p>
                </div>
                <MagneticButton className="rounded-full" strength={5}>
                  <button
                    type="button"
                    onClick={handleOpenDirectWatch}
                    className="px-6 py-2.5 rounded-full bg-[#f0f0eb] hover:bg-[#86bece] text-[#060709] font-display font-bold text-xs flex items-center gap-2 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Watch on YouTube</span>
                  </button>
                </MagneticButton>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-6 space-y-4 max-w-md">
                <div className="p-4 border border-[#eceff3]/15 text-[#eceff3]/50">
                  <VideoOff className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-display text-lg font-bold text-[#eceff3]">
                    No official trailer available.
                  </h4>
                  <p className="text-xs text-[#eceff3]/55 leading-relaxed">
                    An official trailer or teaser is currently not listed for this title on TMDB.
                  </p>
                </div>
                <MagneticButton className="rounded-full" strength={4}>
                  <button
                    type="button"
                    onClick={onClose}
                    className="cyber-pill-cta px-5 py-2 rounded-full text-xs font-medium"
                  >
                    Close
                  </button>
                </MagneticButton>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default TrailerModal;
