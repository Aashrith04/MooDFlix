import React, { useState } from 'react';
import { motion } from 'framer-motion';
import CrosshairReticles from './motion/CrosshairReticles';
import ScrambleText from './motion/ScrambleText';
import { CYBER_EASE } from './motion/constants';

const CX = 210;
const CY = 185;
const RADIUS = 122;

const NODE_ANGLES = [-90, -18, 54, 126, 198];

const ExplainableAI = ({
  detectedEmotion,
  confidence,
  recommendationMode,
  languageFilter,
  platformFilter,
  totalResults,
  detectedIntent,
  detectedGenres,
}) => {
  const [activeNodeId, setActiveNodeId] = useState(null);

  const confidencePct = Math.round((confidence || 0.88) * 100);
  const genresLabel =
    Array.isArray(detectedGenres) && detectedGenres.length
      ? detectedGenres.slice(0, 3).join(', ')
      : 'Adaptive mix';

  const factors = [
    {
      id: 'intent',
      index: '01',
      label: 'Intent Detection',
      short: 'INTENT',
      value: detectedIntent || 'General',
      detail: `Detected intent ${detectedIntent || 'General'} with genre focus ${genresLabel} using hybrid keyword + semantic NLP.`,
    },
    {
      id: 'emotion',
      index: '02',
      label: 'Emotion Signal',
      short: 'EMOTION',
      value: `${detectedEmotion} · ${confidencePct}%`,
      detail: `Identified mood as ${detectedEmotion} with ${confidencePct}% confidence via Sentence-Transformer embeddings.`,
    },
    {
      id: 'strategy',
      index: '03',
      label: 'Strategy Mode',
      short: 'MODE',
      value: recommendationMode,
      detail: `Applied ${recommendationMode}. Candidates are re-ranked for this objective with diversity sampling.`,
    },
    {
      id: 'filters',
      index: '04',
      label: 'Active Filters',
      short: 'FILTERS',
      value: `${languageFilter} / ${platformFilter}`,
      detail: `Language (${languageFilter}) & Platform (${platformFilter}). Excluded watched, hidden, and recently recommended titles.`,
    },
    {
      id: 'ranking',
      index: '05',
      label: 'Ranking & Diversity',
      short: 'RANKING',
      value: `${totalResults} Titles`,
      detail:
        'Quality-weighted ranking (rating, vote count, intent, genre, language) — diversity-sampled so each refresh feels fresh.',
    },
  ];

  const positionedNodes = factors.map((factor, idx) => {
    const rad = (NODE_ANGLES[idx] * Math.PI) / 180;
    return {
      ...factor,
      x: CX + Math.cos(rad) * RADIUS,
      y: CY + Math.sin(rad) * RADIUS,
    };
  });

  const activeFactor = positionedNodes.find((n) => n.id === activeNodeId) || null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: CYBER_EASE }}
      className="relative border border-[#eceff3]/12 bg-[#0b0d12]/80 backdrop-blur-md p-6 sm:p-8 lg:p-10 my-14"
      aria-label="Explainable AI Emotion Node Graph"
    >
      <CrosshairReticles active={Boolean(activeNodeId)} />

      {/* Top Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#eceff3]/12 pb-6 mb-8">
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#86bece]">
            NET · EMOTION NODES
          </div>
          <ScrambleText
            as="h3"
            text="Why These Recommendations?"
            className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#eceff3]"
          />
          <p className="text-xs text-[#eceff3]/55 max-w-xl">
            Curated catalog + hybrid OTT ranking (intent, genre, language, quality). Hover any factor or node to trace its connection.
          </p>
        </div>

        <div className="font-mono text-[11px] uppercase tracking-[0.2em] px-3.5 py-2 border border-[#86bece]/40 bg-[#060709] text-[#86bece] shrink-0">
          {totalResults} Candidates Selected
        </div>
      </div>

      {/* Main Split: Radial Node Graph + Interactive Factor Rows */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Radial SVG Node Graph */}
        <div className="lg:col-span-6 relative flex items-center justify-center border border-[#eceff3]/[0.08] bg-[#060709]/80 p-4">
          <CrosshairReticles size="xs" active={Boolean(activeNodeId)} />

          <svg
            viewBox="0 0 420 370"
            className="w-full max-w-[420px] h-auto select-none"
            role="img"
            aria-label="Interactive radial graph connecting mood factors to the central movie recommendation engine"
          >
            {/* Reference Orbital Rings */}
            <circle cx={CX} cy={CY} r={RADIUS} fill="none" stroke="rgba(236,239,243,0.1)" strokeWidth="1" strokeDasharray="3 6" />
            <circle cx={CX} cy={CY} r={74} fill="none" stroke="rgba(236,239,243,0.06)" strokeWidth="1" />

            {/* Connecting Spokes */}
            {positionedNodes.map((node) => {
              const isActive = activeNodeId === node.id;
              const isDimmed = activeNodeId !== null && !isActive;
              return (
                <line
                  key={`edge-${node.id}`}
                  x1={CX}
                  y1={CY}
                  x2={node.x}
                  y2={node.y}
                  stroke={isActive ? '#86bece' : 'rgba(236,239,243,0.22)'}
                  strokeWidth={isActive ? '2' : '1'}
                  strokeOpacity={isDimmed ? 0.2 : isActive ? 1 : 0.7}
                  style={{ transition: 'stroke 240ms ease, stroke-opacity 240ms ease, stroke-width 240ms ease' }}
                />
              );
            })}

            {/* Outer Factor Nodes */}
            {positionedNodes.map((node) => {
              const isActive = activeNodeId === node.id;
              const isDimmed = activeNodeId !== null && !isActive;
              const labelY = node.y < CY - 40 ? node.y - 24 : node.y > CY + 40 ? node.y + 30 : node.y + 28;
              return (
                <g
                  key={node.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.label}: ${node.value}`}
                  onMouseEnter={() => setActiveNodeId(node.id)}
                  onMouseLeave={() => setActiveNodeId(null)}
                  onFocus={() => setActiveNodeId(node.id)}
                  onBlur={() => setActiveNodeId(null)}
                  className="cursor-pointer focus:outline-none"
                  style={{ opacity: isDimmed ? 0.35 : 1, transition: 'opacity 240ms ease' }}
                >
                  {/* Glow halo when active */}
                  {isActive && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="22"
                      fill="rgba(134,190,206,0.14)"
                      stroke="#86bece"
                      strokeWidth="1"
                      strokeOpacity="0.5"
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="15"
                    fill={isActive ? '#86bece' : '#0b0d12'}
                    stroke={isActive ? '#86bece' : 'rgba(236,239,243,0.35)'}
                    strokeWidth="1.2"
                  />
                  <text
                    x={node.x}
                    y={node.y + 3.5}
                    textAnchor="middle"
                    className={`font-mono text-[9px] font-medium ${
                      isActive ? 'fill-[#060709]' : 'fill-[#eceff3]'
                    }`}
                  >
                    {node.index}
                  </text>
                  <text
                    x={node.x}
                    y={labelY}
                    textAnchor="middle"
                    className={`font-mono text-[9px] tracking-[0.16em] uppercase ${
                      isActive ? 'fill-[#86bece]' : 'fill-[#eceff3]/55'
                    }`}
                  >
                    {node.short}
                  </text>
                </g>
              );
            })}

            {/* Central Recommendation Hub Node */}
            <circle
              cx={CX}
              cy={CY}
              r="34"
              fill="#060709"
              stroke={activeNodeId ? '#86bece' : 'rgba(236,239,243,0.45)'}
              strokeWidth="1.5"
            />
            <circle cx={CX} cy={CY} r="28" fill="none" stroke="rgba(134,190,206,0.3)" strokeWidth="1" strokeDasharray="2 3" />
            <text
              x={CX}
              y={CY - 2}
              textAnchor="middle"
              className="font-mono fill-[#86bece] text-[8px] tracking-[0.2em] uppercase"
            >
              {activeFactor ? activeFactor.short : 'CORE'}
            </text>
            <text
              x={CX}
              y={CY + 11}
              textAnchor="middle"
              className="font-display fill-[#eceff3] text-[10px] font-bold"
            >
              {activeFactor ? activeFactor.index : 'MATCH'}
            </text>
          </svg>
        </div>

        {/* Interactive Reason Factor Rows */}
        <div className="lg:col-span-6 divide-y divide-[#eceff3]/10 border-t border-b border-[#eceff3]/10">
          {positionedNodes.map((factor) => {
            const isActive = activeNodeId === factor.id;
            const isDimmed = activeNodeId !== null && !isActive;
            return (
              <div
                key={factor.id}
                role="button"
                tabIndex={0}
                onMouseEnter={() => setActiveNodeId(factor.id)}
                onMouseLeave={() => setActiveNodeId(null)}
                onFocus={() => setActiveNodeId(factor.id)}
                onBlur={() => setActiveNodeId(null)}
                className={`py-4 px-3 cursor-pointer transition-all duration-300 focus:outline-none ${
                  isActive ? 'bg-[#86bece]/[0.07]' : 'bg-transparent'
                } ${isDimmed ? 'opacity-45' : 'opacity-100'}`}
              >
                <div className="flex items-center justify-between gap-3 mb-1">
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono text-[10px] tracking-[0.2em] ${
                        isActive ? 'text-[#86bece]' : 'text-[#eceff3]/40'
                      }`}
                    >
                      {factor.index}
                    </span>
                    <span className="font-display text-sm sm:text-base font-bold text-[#eceff3]">
                      {factor.label}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.14em] truncate max-w-[165px] ${
                      isActive ? 'text-[#86bece]' : 'text-[#eceff3]/55'
                    }`}
                  >
                    {factor.value}
                  </span>
                </div>
                <p className="text-xs text-[#eceff3]/58 leading-relaxed pl-7">
                  {factor.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
};

export default ExplainableAI;
