import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion';
import { ArrowRight, ArrowDown, Sparkles } from 'lucide-react';
import { detectMood } from '../services/api';
import FilterBar from '../components/FilterBar';
import { useToast } from '../context/ToastContext';
import AmbientParticles from '../components/motion/AmbientParticles';
import ScrambleText from '../components/motion/ScrambleText';
import ScrollProgressRail from '../components/motion/ScrollProgressRail';
import CrosshairReticles from '../components/motion/CrosshairReticles';
import { CYBER_EASE } from '../components/motion/constants';

const SAMPLE_PROMPTS = [
  'I feel lonely today after moving to a new city.',
  'Extremely stressed after a chaotic work day.',
  'Super excited for the upcoming weekend adventure!',
  'Feeling heartbroken and melancholic after a breakup.',
  'Bored looking for something witty and hilarious.',
  'Feeling peaceful and looking for a deep sci-fi story.',
];

const MODES = [
  { id: 'Match My Mood', index: '01', label: 'Match My Mood', desc: 'Mirror your exact emotional frequency.' },
  { id: 'Cheer Me Up', index: '02', label: 'Cheer Me Up', desc: 'Uplifting cinema to invert heavy moods.' },
  { id: 'Inspire Me', index: '03', label: 'Inspire Me', desc: 'Stories of ambition, craft & resilience.' },
  { id: 'Make Me Laugh', index: '04', label: 'Make Me Laugh', desc: 'Sharp comedy & effortless release.' },
  { id: 'Surprise Me', index: '05', label: 'Surprise Me', desc: 'Curated global hidden cinema gems.' },
];

const PIPELINE_STAGES = [
  {
    index: '01',
    title: 'Sense.',
    subtitle: 'Natural Language Emotion Parsing',
    body: 'Describe your day in raw prose. Our NLP layer reads sentiment, nuance, and implicit intent across twelve emotional axes with calibrated confidence scores.',
    metric: '12 EMOTION VECTORS',
  },
  {
    index: '02',
    title: 'Map.',
    subtitle: 'Multilingual Semantic Alignment',
    body: 'Your emotional state is aligned across Hollywood, Tollywood, Bollywood, K-Drama, Anime, and world cinema using language, platform, and quality-aware signals.',
    metric: '14+ CINEMA LANGUAGES',
  },
  {
    index: '03',
    title: 'Recommend.',
    subtitle: 'Diversity-Sampled Curated Rows',
    body: 'Strategy-aware ranking removes watched and hidden titles, balances ratings with novelty, and explains every match with an interactive rationale graph.',
    metric: 'EXPLAINABLE RANKING',
  },
];

const RAIL_SECTIONS = [
  { id: 'hero-signal', index: '01', label: 'SIGNAL' },
  { id: 'mood-prompt', index: '02', label: 'PROMPT' },
  { id: 'how-it-works', index: '03', label: 'PIPELINE' },
  { id: 'strategy-modes', index: '04', label: 'MODES' },
];

const BRAND_LETTERS = 'MOODFLIX'.split('');

const HowItWorksSequence = ({ prefersReducedMotion }) => {
  const containerRef = useRef(null);
  const [activeStage, setActiveStage] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const orbitRotate = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const innerRotate = useTransform(scrollYProgress, [0, 1], [0, -160]);
  const railScaleY = useTransform(scrollYProgress, [0, 1], [0.15, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (latest < 0.34) setActiveStage(0);
    else if (latest < 0.68) setActiveStage(1);
    else setActiveStage(2);
  });

  if (prefersReducedMotion) {
    return (
      <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-12 space-y-3">
          <div className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#86bece]">
            03 / Pipeline Architecture
          </div>
          <ScrambleText
            as="h2"
            text="How It Works"
            className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#eceff3]"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PIPELINE_STAGES.map((stage) => (
            <div
              key={stage.index}
              className="relative border border-[#eceff3]/12 bg-[#0b0d12]/70 p-8 space-y-4"
            >
              <CrosshairReticles active />
              <div className="font-mono text-xs text-[#86bece]">{stage.index} / {stage.metric}</div>
              <h3 className="font-display text-3xl font-bold text-[#eceff3]">{stage.title}</h3>
              <p className="text-sm text-[#eceff3]/65 leading-relaxed">{stage.body}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      id="how-it-works"
      ref={containerRef}
      className="relative lg:h-[260vh] border-t border-[#eceff3]/10"
    >
      <div className="lg:sticky lg:top-0 lg:h-screen flex items-center py-20 lg:py-0 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: 3-stage vertical sequence */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#86bece]">
                03 / Pipeline Architecture
              </div>
              <ScrambleText
                as="h2"
                text="How It Works"
                className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#eceff3]"
              />
            </div>

            <div className="relative pl-6 sm:pl-8 space-y-8">
              <div className="absolute left-0 top-1 bottom-1 w-px bg-[#eceff3]/12" />
              <motion.div
                style={{ scaleY: railScaleY }}
                className="hidden lg:block absolute left-0 top-1 bottom-1 w-[1.5px] bg-[#86bece] origin-top shadow-glow-cyan-sm"
              />

              {PIPELINE_STAGES.map((stage, idx) => {
                const isActive = idx === activeStage;
                return (
                  <div
                    key={stage.index}
                    onClick={() => setActiveStage(idx)}
                    onMouseEnter={() => setActiveStage(idx)}
                    className={`relative cursor-pointer transition-opacity duration-500 ${
                      isActive ? 'opacity-100' : 'opacity-30 hover:opacity-65 lg:opacity-25'
                    }`}
                  >
                    <span
                      className={`hidden sm:block absolute -left-[29px] sm:-left-[37px] top-3 w-2.5 h-2.5 rounded-full border transition-all duration-300 ${
                        isActive
                          ? 'bg-[#86bece] border-[#86bece] shadow-glow-cyan-sm scale-125'
                          : 'bg-[#060709] border-[#eceff3]/30'
                      }`}
                    />
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-xs text-[#86bece] tracking-[0.2em]">
                        {stage.index}
                      </span>
                      <h3 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#eceff3]">
                        {stage.title}
                      </h3>
                    </div>
                    <div className="mt-2 ml-8 sm:ml-9 space-y-1.5 max-w-xl">
                      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#86bece]/90">
                        {stage.subtitle}
                      </div>
                      <p className="text-sm text-[#eceff3]/68 leading-relaxed">
                        {stage.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Rotating SVG Wireframe Orbital Diagram */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="relative w-full max-w-[380px] aspect-square border border-[#eceff3]/12 bg-[#0b0d12]/60 p-8 flex items-center justify-center">
              <CrosshairReticles active />

              <div className="absolute top-3 left-4 font-mono text-[9px] uppercase tracking-[0.24em] text-[#eceff3]/45">
                ORBIT · VECTOR FIELD
              </div>
              <div className="absolute bottom-3 right-4 font-mono text-[9px] uppercase tracking-[0.24em] text-[#86bece]">
                {PIPELINE_STAGES[activeStage].metric}
              </div>

              <svg viewBox="0 0 320 320" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
                {/* Static crosshair axes */}
                <line x1="160" y1="12" x2="160" y2="308" stroke="rgba(236,239,243,0.1)" strokeWidth="1" />
                <line x1="12" y1="160" x2="308" y2="160" stroke="rgba(236,239,243,0.1)" strokeWidth="1" />

                {/* Outer dashed reference ring */}
                <circle cx="160" cy="160" r="128" stroke="rgba(236,239,243,0.14)" strokeWidth="1" strokeDasharray="3 7" />

                {/* Scroll-rotated elliptical wireframe orbitals */}
                <motion.g style={{ rotate: orbitRotate, transformOrigin: '160px 160px' }}>
                  <ellipse
                    cx="160"
                    cy="160"
                    rx="118"
                    ry="46"
                    stroke={activeStage === 0 ? '#86bece' : 'rgba(236,239,243,0.28)'}
                    strokeWidth={activeStage === 0 ? '1.4' : '1'}
                    transform="rotate(-24 160 160)"
                  />
                  <ellipse
                    cx="160"
                    cy="160"
                    rx="118"
                    ry="46"
                    stroke={activeStage === 1 ? '#86bece' : 'rgba(236,239,243,0.28)'}
                    strokeWidth={activeStage === 1 ? '1.4' : '1'}
                    transform="rotate(36 160 160)"
                  />
                  <circle cx="278" cy="160" r="4" fill="#86bece" />
                  <circle cx="42" cy="160" r="2.5" fill="#eceff3" opacity="0.6" />
                </motion.g>

                <motion.g style={{ rotate: innerRotate, transformOrigin: '160px 160px' }}>
                  <circle
                    cx="160"
                    cy="160"
                    r="72"
                    stroke={activeStage === 2 ? '#86bece' : 'rgba(236,239,243,0.22)'}
                    strokeWidth={activeStage === 2 ? '1.5' : '1'}
                    strokeDasharray="6 6"
                  />
                  <polygon
                    points="160,96 215,192 105,192"
                    stroke="rgba(134,190,206,0.45)"
                    strokeWidth="1"
                  />
                  <circle cx="160" cy="88" r="3" fill="#86bece" />
                </motion.g>

                {/* Core Hub */}
                <circle cx="160" cy="160" r="24" fill="#060709" stroke="#86bece" strokeWidth="1.2" />
                <text
                  x="160"
                  y="164"
                  textAnchor="middle"
                  className="font-mono fill-[#eceff3] text-[10px] tracking-[0.18em]"
                >
                  {PIPELINE_STAGES[activeStage].index}
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const LandingPage = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const prefersReducedMotion = useReducedMotion();
  const heroScrollRef = useRef(null);

  const [inputText, setInputText] = useState('');
  const [selectedMode, setSelectedMode] = useState('Match My Mood');
  const [selectedLanguage, setSelectedLanguage] = useState('Any Language');
  const [selectedPlatform, setSelectedPlatform] = useState('Any Platform');
  const [selectedType, setSelectedType] = useState('All Types');
  const [detectionResult, setDetectionResult] = useState(null);
  const [isDetecting, setIsDetecting] = useState(false);

  // Scroll choreography for the pinned multi-chapter hero
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroScrollRef,
    offset: ['start start', 'end end'],
  });

  // Chapter 01 / Signal (0.0 -> 0.28)
  const ch1Opacity = useTransform(heroProgress, [0, 0.2, 0.28], [1, 1, 0]);
  const ch1Y = useTransform(heroProgress, [0, 0.28], [0, -48]);
  const ch1Scale = useTransform(heroProgress, [0, 0.28], [1, 0.94]);

  // Chapter 02 / Emotion (0.2 -> 0.56) — geometric emblem splits around central vertical hairline
  const ch2Opacity = useTransform(heroProgress, [0.18, 0.28, 0.48, 0.58], [0, 1, 1, 0]);
  const leftRingX = useTransform(heroProgress, [0.22, 0.54], [0, -92]);
  const rightRingX = useTransform(heroProgress, [0.22, 0.54], [0, 92]);
  const splitLineScale = useTransform(heroProgress, [0.2, 0.42], [0, 1]);

  // Chapter 03 / Dual Modes (0.48 -> 0.80)
  const ch3Opacity = useTransform(heroProgress, [0.46, 0.56, 0.72, 0.82], [0, 1, 1, 0]);
  const ch3LeftX = useTransform(heroProgress, [0.48, 0.62], [-36, 0]);
  const ch3RightX = useTransform(heroProgress, [0.48, 0.62], [36, 0]);

  // Chapter 04 / Prompt (0.72 -> 1.0)
  const ch4Opacity = useTransform(heroProgress, [0.72, 0.84, 1], [0, 1, 1]);
  const ch4Y = useTransform(heroProgress, [0.72, 0.86], [36, 0]);

  // Chapter indicator index
  const [heroChapter, setHeroChapter] = useState('01');
  useMotionValueEvent(heroProgress, 'change', (v) => {
    if (v < 0.24) setHeroChapter('01');
    else if (v < 0.52) setHeroChapter('02');
    else if (v < 0.76) setHeroChapter('03');
    else setHeroChapter('04');
  });

  // Track pointer-events per chapter so hidden chapters never steal clicks
  const [heroActiveIdx, setHeroActiveIdx] = useState(0);
  useMotionValueEvent(heroProgress, 'change', (v) => {
    if (v < 0.24) setHeroActiveIdx(0);
    else if (v < 0.52) setHeroActiveIdx(1);
    else if (v < 0.76) setHeroActiveIdx(2);
    else setHeroActiveIdx(3);
  });

  const handleTextChange = async (val) => {
    setInputText(val);
    if (val.trim().length > 4) {
      setIsDetecting(true);
      try {
        const res = await detectMood(val);
        setDetectionResult(res);
      } catch {
        // Silent catch during live preview typing
      } finally {
        setIsDetecting(false);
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
        initialDetection: detectionResult,
      },
    });
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative bg-[#060709] text-[#eceff3] overflow-x-clip">
      <ScrollProgressRail sections={RAIL_SECTIONS} />

      {/* ============================================================
          SECTION 01: PINNED MULTI-CHAPTER SCROLL HERO (Desktop)
         ============================================================ */}
      <section
        id="hero-signal"
        ref={heroScrollRef}
        className={`relative ${prefersReducedMotion ? 'min-h-screen' : 'lg:h-[380vh]'}`}
      >
        <div
          className={`relative ${
            prefersReducedMotion
              ? 'min-h-screen flex items-center'
              : 'lg:sticky lg:top-0 lg:h-screen min-h-[88vh] flex items-center'
          } overflow-hidden`}
        >
          {/* Ambient Particle Starfield */}
          <AmbientParticles className="absolute inset-0 w-full h-full z-0" />

          {/* Subtle Radial Ice-Cyan Atmosphere */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[68vw] max-w-[780px] aspect-square rounded-full bg-[#86bece]/[0.05] blur-[120px] z-0"
          />

          {/* Subtle Grid Lines */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 editorial-grid-bg opacity-45 z-0" />

          {/* Desktop Pinned Multi-Chapter Stage */}
          {!prefersReducedMotion && (
            <div className="hidden lg:block relative z-10 w-full h-full">
              {/* Top HUD telemetry inside sticky hero */}
              <div className="absolute top-24 left-8 right-16 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.26em] text-[#eceff3]/50">
                <span>
                  <span className="text-[#86bece]">{heroChapter}</span> / 04 —{' '}
                  {heroChapter === '01'
                    ? 'SIGNAL'
                    : heroChapter === '02'
                    ? 'EMOTION'
                    : heroChapter === '03'
                    ? 'DUAL MODES'
                    : 'PROMPT'}
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection('mood-prompt')}
                  className="inline-flex items-center gap-1.5 text-[#eceff3]/70 hover:text-[#86bece] transition-colors pointer-events-auto"
                >
                  <span>Skip intro</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Chapter 01 / Signal */}
              <motion.div
                style={{ opacity: ch1Opacity, y: ch1Y, scale: ch1Scale }}
                className={`absolute inset-0 flex flex-col items-center justify-center px-8 text-center ${
                  heroActiveIdx === 0 ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#86bece] mb-6">
                  AI-Powered Multilingual Cinema Engine
                </div>
                <h1 className="font-display font-bold text-hero-xl uppercase text-[#eceff3] flex items-center justify-center overflow-hidden">
                  {BRAND_LETTERS.map((letter, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, y: 48, clipPath: 'inset(0 0 100% 0)' }}
                      animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                      transition={{
                        duration: 0.72,
                        delay: 0.08 + i * 0.045,
                        ease: CYBER_EASE,
                      }}
                      className={i >= 4 ? 'text-[#86bece]' : ''}
                    >
                      {letter}
                    </motion.span>
                  ))}
                </h1>
                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.48, ease: CYBER_EASE }}
                  className="mt-6 max-w-xl text-base text-[#eceff3]/60 leading-relaxed"
                >
                  Don&apos;t pick genres. <span className="text-[#eceff3]">Tell us how you feel.</span>{' '}
                  Scroll to decode your emotional signal into global cinema.
                </motion.p>
                <div className="mt-10 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToSection('mood-prompt')}
                    className="cyber-pill-cta px-6 py-3 rounded-full text-xs font-medium tracking-wide inline-flex items-center gap-2"
                  >
                    <span>Skip intro</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>

              {/* Chapter 02 / Emotion — splitting geometric rings around central vertical hairline */}
              <motion.div
                style={{ opacity: ch2Opacity }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center px-8"
              >
                {/* Central vertical ice-cyan hairline */}
                <motion.div
                  style={{ scaleY: splitLineScale }}
                  className="absolute top-[18%] bottom-[18%] left-1/2 -translate-x-1/2 w-px bg-[#86bece]/70 origin-center"
                />

                {/* Left Splitting Emblem */}
                <motion.div
                  style={{ x: leftRingX }}
                  className="absolute w-72 h-72 flex items-center justify-center"
                >
                  <svg viewBox="0 0 260 260" className="w-full h-full" fill="none" aria-hidden="true">
                    <circle cx="130" cy="130" r="110" stroke="rgba(236,239,243,0.22)" strokeWidth="1" />
                    <circle cx="130" cy="130" r="76" stroke="#86bece" strokeWidth="1" strokeDasharray="4 6" />
                    <path d="M130 8V252" stroke="rgba(134,190,206,0.35)" strokeWidth="1" />
                  </svg>
                </motion.div>

                {/* Right Splitting Emblem */}
                <motion.div
                  style={{ x: rightRingX }}
                  className="absolute w-72 h-72 flex items-center justify-center"
                >
                  <svg viewBox="0 0 260 260" className="w-full h-full" fill="none" aria-hidden="true">
                    <circle cx="130" cy="130" r="110" stroke="rgba(236,239,243,0.22)" strokeWidth="1" />
                    <circle cx="130" cy="130" r="46" stroke="#86bece" strokeWidth="1" />
                    <path d="M8 130H252" stroke="rgba(134,190,206,0.35)" strokeWidth="1" />
                  </svg>
                </motion.div>

                <div className="relative z-10 text-center max-w-lg px-6 py-4 bg-[#060709]/65 backdrop-blur-sm border border-[#eceff3]/12">
                  <CrosshairReticles active size="xs" />
                  <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#86bece] mb-2">
                    02 / Emotion Vector Split
                  </div>
                  <h2 className="font-display text-4xl font-bold tracking-[-0.03em] text-[#eceff3]">
                    Sentiment &amp; Intent, Separated.
                  </h2>
                  <p className="mt-2 text-sm text-[#eceff3]/60">
                    Raw mood prose splits into primary emotion, genre signal, language preference, and pacing objective.
                  </p>
                </div>
              </motion.div>

              {/* Chapter 03 / Dual Modes — diagonal split feature callouts */}
              <motion.div
                style={{ opacity: ch3Opacity }}
                className={`absolute inset-0 flex items-center justify-center px-10 ${
                  heroActiveIdx === 2 ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <div className="relative max-w-5xl w-full grid grid-cols-2 border border-[#eceff3]/12 bg-[#0b0d12]/70 backdrop-blur-md">
                  <CrosshairReticles active />

                  {/* Diagonal divider SVG */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 w-full h-full"
                  >
                    <line x1="56" y1="0" x2="44" y2="100" stroke="rgba(134,190,206,0.45)" strokeWidth="0.35" />
                  </svg>

                  {/* Left Mode: Mood Detection */}
                  <motion.div style={{ x: ch3LeftX }} className="p-12 space-y-5">
                    <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#86bece]">
                      03.A / Signal Engine
                    </div>
                    <h3 className="font-display text-4xl font-bold tracking-[-0.03em] text-[#eceff3]">
                      Mood Detection
                    </h3>
                    <p className="text-sm text-[#eceff3]/62 leading-relaxed max-w-sm">
                      Real-time NLP classification interprets freeform text with confidence telemetry before you even hit submit.
                    </p>
                    <button
                      type="button"
                      onClick={() => scrollToSection('mood-prompt')}
                      className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#86bece] hover:text-[#eceff3] transition-colors pt-2"
                    >
                      <span>Enter</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>

                  {/* Right Mode: Multilingual Cinema */}
                  <motion.div style={{ x: ch3RightX }} className="p-12 pl-16 space-y-5 text-right flex flex-col items-end">
                    <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#86bece]">
                      03.B / Global Corpus
                    </div>
                    <h3 className="font-display text-4xl font-bold tracking-[-0.03em] text-[#eceff3]">
                      Multilingual Cinema
                    </h3>
                    <p className="text-sm text-[#eceff3]/62 leading-relaxed max-w-sm">
                      Curated OTT discovery across English, Telugu, Hindi, Tamil, Malayalam, Korean, Japanese, and world cinema.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/recommendations', { state: { text: inputText || 'I feel curious for an unforgettable story.', mode: selectedMode } })}
                      className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#86bece] hover:text-[#eceff3] transition-colors pt-2"
                    >
                      <span>Enter</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                </div>
              </motion.div>

              {/* Chapter 04 / Prompt — live inline quick mood box */}
              <motion.div
                style={{ opacity: ch4Opacity, y: ch4Y }}
                className={`absolute inset-0 flex items-center justify-center px-8 ${
                  heroActiveIdx === 3 ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <div className="relative max-w-2xl w-full border border-[#eceff3]/15 bg-[#0b0d12]/88 backdrop-blur-xl p-8 space-y-5">
                  <CrosshairReticles active />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#86bece]">
                      04 / Live Prompt
                    </span>
                    {detectionResult && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#eceff3] flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#86bece] animate-pulse" />
                        {detectionResult.primary_emotion} · {Math.round((detectionResult.confidence || 0.88) * 100)}%
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#eceff3]">
                    Tell us how you feel right now.
                  </h2>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <textarea
                      value={inputText}
                      onChange={(e) => handleTextChange(e.target.value)}
                      rows={2}
                      placeholder="e.g. 'Exhausted after work and craving something warm and witty'"
                      className="w-full bg-[#060709] border border-[#eceff3]/15 focus:border-[#86bece] px-4 py-3 text-sm text-[#eceff3] placeholder-[#eceff3]/30 focus:outline-none resize-none transition-colors"
                    />
                    <div className="flex items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => scrollToSection('mood-prompt')}
                        className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#eceff3]/55 hover:text-[#86bece] transition-colors"
                      >
                        Full filters &amp; modes ↓
                      </button>
                      <button
                        type="submit"
                        className="cyber-pill-cta px-6 py-2.5 rounded-full text-xs font-medium inline-flex items-center gap-2"
                      >
                        <span>Generate Recommendations</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>

              {/* Bottom scroll indicator */}
              <div className="absolute bottom-8 left-8 right-16 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-[#eceff3]/35 pointer-events-none">
                <span>Scroll to advance sequence</span>
                <span>{Math.round(heroActiveIdx * 25 + 25)}% · SIGNAL LOCK</span>
              </div>
            </div>
          )}

          {/* Mobile & Reduced-Motion Clean Hero */}
          <div
            className={`${
              prefersReducedMotion ? 'flex' : 'flex lg:hidden'
            } relative z-10 max-w-4xl mx-auto w-full flex-col items-center text-center px-5 pt-28 pb-16 space-y-6`}
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#86bece]">
              01 / Multilingual Cinema Engine
            </div>
            <h1 className="font-display font-bold text-hero-xl uppercase text-[#eceff3]">
              MOOD<span className="text-[#86bece]">FLIX</span>
            </h1>
            <p className="text-base sm:text-lg text-[#eceff3]/62 max-w-xl leading-relaxed">
              Don&apos;t pick genres. Tell us how you feel. AI-powered emotion detection across Hollywood, Tollywood, Bollywood, K-Drama, Anime &amp; global cinema.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('mood-prompt')}
                className="cyber-pill-cta px-6 py-3 rounded-full text-xs font-medium inline-flex items-center gap-2"
              >
                <span>Skip intro</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 02: FULL PROMPT STUDIO (POST /api/detect-mood & /recommend)
         ============================================================ */}
      <section
        id="mood-prompt"
        className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-t border-[#eceff3]/10"
      >
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#86bece]">
                02 / Emotion Prompt Studio
              </div>
              <ScrambleText
                as="h2"
                text="Describe Your Mood"
                className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#eceff3]"
              />
            </div>
            <p className="text-sm text-[#eceff3]/55 max-w-sm">
              Type freely or select a calibrated sample prompt below to preview live emotion detection.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: CYBER_EASE }}
            className="relative glass-panel p-6 sm:p-10 space-y-8"
          >
            <CrosshairReticles active />

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="relative space-y-2.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="mood-input-textarea"
                    className="font-mono text-[10px] font-medium text-[#eceff3]/55 uppercase tracking-[0.24em]"
                  >
                    Input · Emotional State
                  </label>
                  {isDetecting && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#86bece]">
                      Scanning vectors...
                    </span>
                  )}
                </div>

                <textarea
                  id="mood-input-textarea"
                  value={inputText}
                  onChange={(e) => handleTextChange(e.target.value)}
                  placeholder="e.g. 'I feel lonely today after moving to a new city' or 'Exhausted from work and need a hilarious movie'"
                  rows={3}
                  className="w-full bg-[#060709] border border-[#eceff3]/15 focus:border-[#86bece] px-4 py-4 text-[#eceff3] placeholder-[#eceff3]/28 text-base sm:text-lg focus:outline-none transition-colors resize-none"
                />

                {/* Instant Emotion Preview Badge */}
                {detectionResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-[#060709] border border-[#86bece]/50 font-mono text-[11px] uppercase tracking-[0.14em]"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#86bece] animate-pulse" />
                    <span className="text-[#eceff3]/70">Detected:</span>
                    <strong className="text-[#eceff3] font-medium">
                      {detectionResult.primary_emotion}
                    </strong>
                    <span className="text-[#86bece]">
                      {Math.round((detectionResult.confidence || 0.88) * 100)}%
                    </span>
                  </motion.div>
                )}
              </div>

              {/* Quick Sample Prompts */}
              <div className="space-y-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#eceff3]/45 block">
                  Sample Signals
                </span>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_PROMPTS.map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleTextChange(prompt)}
                      className="px-3.5 py-2 border border-[#eceff3]/12 bg-[#060709]/80 hover:border-[#86bece]/60 hover:text-[#eceff3] text-xs text-[#eceff3]/65 transition-colors text-left"
                    >
                      {prompt}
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
                  setSelectedLanguage('Any Language');
                  setSelectedPlatform('Any Platform');
                  setSelectedType('All Types');
                }}
              />

              {/* Strategy Mode Selection */}
              <div id="strategy-modes" className="space-y-3 scroll-mt-28">
                <label className="font-mono text-[10px] font-medium text-[#eceff3]/55 uppercase tracking-[0.24em] block">
                  Strategy Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {MODES.map((mode) => {
                    const isSelected = selectedMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setSelectedMode(mode.id)}
                        className={`relative p-4 border text-left flex flex-col justify-between gap-3 transition-all duration-300 ${
                          isSelected
                            ? 'bg-[#f0f0eb] border-[#f0f0eb] text-[#060709]'
                            : 'bg-[#060709]/80 border-[#eceff3]/12 text-[#eceff3]/75 hover:border-[#86bece]/50 hover:text-[#eceff3]'
                        }`}
                      >
                        <span
                          className={`font-mono text-[10px] tracking-[0.2em] ${
                            isSelected ? 'text-[#060709]/65' : 'text-[#86bece]'
                          }`}
                        >
                          {mode.index}
                        </span>
                        <div>
                          <div className="font-display text-sm font-bold leading-snug">
                            {mode.label}
                          </div>
                          <div
                            className={`text-[11px] leading-snug mt-1 ${
                              isSelected ? 'text-[#060709]/70' : 'text-[#eceff3]/45'
                            }`}
                          >
                            {mode.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-4 px-6 rounded-full bg-[#f0f0eb] hover:bg-[#86bece] text-[#060709] font-display font-bold text-sm sm:text-base tracking-wide flex items-center justify-center gap-3 transition-colors duration-300"
              >
                <Sparkles className="w-4 h-4" />
                <span>Generate AI Movie Recommendations</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* ============================================================
          SECTION 03: PINNED 3-STAGE HOW IT WORKS SEQUENCE
         ============================================================ */}
      <HowItWorksSequence prefersReducedMotion={prefersReducedMotion} />
    </div>
  );
};

export default LandingPage;
