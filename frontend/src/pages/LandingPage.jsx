import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Globe, SlidersHorizontal } from 'lucide-react';
import { detectMood } from '../services/api';
import FilterBar from '../components/FilterBar';
import { useToast } from '../context/ToastContext';

const SAMPLE_PROMPTS = [
  "I feel lonely today after moving to a new city.",
  "Extremely stressed after a chaotic work day.",
  "Super excited for the upcoming weekend adventure!",
  "Feeling heartbroken and melancholic after a breakup.",
  "Bored looking for something witty and hilarious.",
  "Feeling peaceful and looking for a deep sci-fi story."
];

const MODES = [
  { id: 'Match My Mood', label: 'Match My Mood', desc: 'Find movies that mirror your exact feelings', icon: '🎭' },
  { id: 'Cheer Me Up', label: 'Cheer Me Up', desc: 'Uplifting cinema to turn bad vibes around', icon: '☀️' },
  { id: 'Inspire Me', label: 'Inspire Me', desc: 'Stories of triumph, ambition & motivation', icon: '🚀' },
  { id: 'Make Me Laugh', label: 'Make Me Laugh', desc: 'Pure hilarious comedy & witty humor', icon: '😂' },
  { id: 'Surprise Me', label: 'Surprise Me', desc: 'Handpicked cinematic hidden gems', icon: '🔮' },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  
  const [inputText, setInputText] = useState('');
  const [selectedMode, setSelectedMode] = useState('Match My Mood');
  const [selectedLanguage, setSelectedLanguage] = useState('Any Language');
  const [selectedPlatform, setSelectedPlatform] = useState('Any Platform');
  const [selectedType, setSelectedType] = useState('All Types');
  const [detectionResult, setDetectionResult] = useState(null);

  const handleTextChange = async (val) => {
    setInputText(val);
    if (val.trim().length > 4) {
      try {
        const res = await detectMood(val);
        setDetectionResult(res);
      } catch (err) {
        // Silent catch during preview typing
      }
    } else {
      setDetectionResult(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) {
      addToast('Please enter how you are feeling right now.', 'error');
      return;
    }
    navigate('/recommendations', {
      state: {
        text: inputText,
        mode: selectedMode,
        language: selectedLanguage,
        streaming_platform: selectedPlatform,
        media_type: selectedType,
        initialDetection: detectionResult
      }
    });
  };

  return (
    <div className="relative min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden flex flex-col justify-center max-w-5xl mx-auto">
      {/* Background Animated Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="text-center relative z-10 space-y-8">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900/90 border border-red-500/30 text-red-400 text-xs font-bold tracking-wide shadow-xl backdrop-blur-md"
        >
          <Sparkles className="w-4 h-4 text-red-500" />
          <span>AI-POWERED MULTILINGUAL CINEMA RECOMMENDER</span>
        </motion.div>

        {/* Hero Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-tight"
        >
          Don't pick genres. <br />
          <span className="text-gradient">Tell us how you feel.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-base sm:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed"
        >
          MoodFlix AI analyzes your natural text emotions across Hollywood, Tollywood, Bollywood, K-Drama, Anime & global cinema using high-dimensional vector embeddings.
        </motion.p>

        {/* Main Input Form Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-panel p-6 sm:p-8 rounded-3xl shadow-2xl border border-white/10 text-left space-y-6"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">
                Express Your Emotional State
              </label>
              <textarea
                value={inputText}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder="e.g. 'I feel lonely today after moving to a new city' or 'Exhausted from work and need a hilarious movie'"
                rows={3}
                className="w-full bg-zinc-950/80 border border-zinc-800 rounded-2xl p-4 text-white text-base sm:text-lg focus:outline-none focus:border-red-600 focus:ring-2 focus:ring-red-600/30 transition-all resize-none shadow-inner"
              />

              {/* Instant Emotion Preview Badge */}
              {detectionResult && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute bottom-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-950/80 border border-red-500/40 backdrop-blur-md shadow-lg"
                >
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  <span className="text-xs font-bold text-red-200">
                    Detected: <strong className="text-white">{detectionResult.primary_emotion}</strong> ({Math.round((detectionResult.confidence || 0.88) * 100)}%)
                  </span>
                </motion.div>
              )}
            </div>

            {/* Quick Sample Prompts */}
            <div>
              <span className="text-xs font-semibold text-zinc-400 block mb-2">Or click a sample emotion:</span>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleTextChange(prompt)}
                    className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 hover:text-white transition-all text-left"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>

            {/* Personalization Filter Controls */}
            <FilterBar
              selectedLanguage={selectedLanguage}
              onLanguageChange={setSelectedLanguage}
              selectedPlatform={selectedPlatform}
              onPlatformChange={setSelectedPlatform}
              selectedType={selectedType}
              onTypeChange={setSelectedType}
              onResetFilters={() => {
                setSelectedLanguage("Any Language");
                setSelectedPlatform("Any Platform");
                setSelectedType("All Types");
              }}
            />

            {/* Recommendation Mode Selection */}
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">
                Choose Recommendation Strategy Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {MODES.map((mode) => {
                  const isSelected = selectedMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setSelectedMode(mode.id)}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all duration-200 ${
                        isSelected
                          ? 'bg-red-600/20 border-red-500 text-white shadow-lg shadow-red-600/20 ring-1 ring-red-500'
                          : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      <div className="text-xl mb-1">{mode.icon}</div>
                      <div>
                        <div className="text-xs font-bold">{mode.label}</div>
                        <div className="text-[10px] text-zinc-500 leading-tight mt-0.5">{mode.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-3 shadow-xl shadow-red-600/40 hover:shadow-red-600/60 transition-all transform hover:-translate-y-0.5"
            >
              <Sparkles className="w-5 h-5 text-yellow-300" />
              <span>Generate AI Movie Recommendations</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default LandingPage;
