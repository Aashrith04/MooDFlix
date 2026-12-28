import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Preloader from './components/motion/Preloader';
import CurtainTransition from './components/motion/CurtainTransition';
import LandingPage from './pages/LandingPage';
import RecommendationsPage from './pages/RecommendationsPage';
import FavoritesPage from './pages/FavoritesPage';
import MoodHistoryPage from './pages/MoodHistoryPage';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';
import { ToastProvider } from './context/ToastContext';

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <Preloader />
        <Router>
          <CurtainTransition>
            <div className="min-h-screen bg-[#060709] text-[#eceff3] flex flex-col font-sans selection:bg-[#86bece]/30 selection:text-[#eceff3]">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/recommendations" element={<RecommendationsPage />} />
                  <Route path="/favorites" element={<FavoritesPage />} />
                  <Route path="/history" element={<MoodHistoryPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </CurtainTransition>
        </Router>
      </ToastProvider>
    </MotionConfig>
  );
}

export default App;
