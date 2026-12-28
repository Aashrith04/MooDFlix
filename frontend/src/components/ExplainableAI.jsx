import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CrosshairReticles,
  ScrambleText,
  Tilt3DCard,
  CYBER_EASE,
} from './motion';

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
      initial={{ opacity: 0, y: 26, rotateX: -6 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.58, ease: CYBER_EASE }}
      style={{ transformPerspective: 1200 }}
      className="rim-light-frame relative border border-[#eceff3]/12 bg-[#0b0d12]/80 backdrop-blur-md p-6 sm:p-8 lg:p-10 my-14"
      aria-label="Explainable AI Emotion Node Graph"
    >
      <CrosshairReticles active={Boolean(activeNodeId)} />

      {/* Header */}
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
            Curated catalog + hybrid OTT ranking (intent, genre, language, quality). Tilt the graph or hover any factor to trace its glowing vector link.
          </p>
        </div>

        <div className="font-mono text-[11px] uppercase tracking-[0.2em] px-3.5 py-2 border border-[#86bece]/40 bg-[#060709] text-[#86bece] shrink-0">
          {totalResults} Candidates Selected
        </div>
      </div>

      {/* Main Split: 3D Isometric Radial Node Graph + Interactive Factor Rows */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6">
          <Tilt3DCard
            maxTilt={9}
            perspective={1000}
            reticleSize="xs"
            innerClassName="relative flex items-center justify-center border border-[#eceff3]/[0.09] bg-[#060709]/85 p-4"
          >
            <svg
              viewBox="0 0 420 370"
              style={{ transform: 'translateZ(26px)' }}
              className="w-full max-w-[420px] h-auto select-none drop-shadow-[0_14px_28px_rgba(0,0,0,0.6)]"
              role="img"
              aria-label="Interactive 3D radial graph connecting mood factors to the central movie recommendation engine"
            >
              {/* Reference Orbital Rings */}
              <circle cx={CX} cy={CY} r={RADIUS} fill="none" stroke="rgba(236,239,243,0.11)" strokeWidth="1" strokeDasharray="3 6" />
              <circle cx={CX} cy={CY} r={74} fill="none" stroke="rgba(134,190,206,0.12)" strokeWidth="1" />

              {/* Base Connecting Spokes */}
              {positionedNodes.map((node) => {
                const isActive = activeNodeId === node.id;
                const isDimmed = activeNodeId !== null && !isActive;
                return (
                  <g key={`edge-${node.id}`}>
                    <line
                      x1={CX}
                      y1={CY}
                      x2={node.x}
                      y2={node.y}
                      stroke={isActive ? '#86bece' : 'rgba(236,239,243,0.22)'}
                      strokeWidth={isActive ? '2.2' : '1'}
                      strokeOpacity={isDimmed ? 0.16 : isActive ? 0.55 : 0.7}
                      style={{ transition: 'stroke 240ms ease, stroke-opacity 240ms ease' }}
                    />
                    {/* Animated Glowing Dash-Flow Overlay */}
                    {(isActive || activeNodeId === null) && (
                      <line
                        x1={CX}
                        y1={CY}
                        x2={node.x}
                        y2={node.y}
                        stroke="#86bece"
                        strokeWidth={isActive ? '2.2' : '1'}
                        strokeOpacity={isActive ? 1 : 0.35}
                        strokeLinecap="round"
                        className="node-dash-flow"
                      />
                    )}
                  </g>
                );
              })}

              {/* Outer Pulsing Factor Nodes */}
              {positionedNodes.map((node) => {
                const isActive = activeNodeId === node.id;
                const isDimmed = activeNodeId !== null && !isActive;
                const labelY = node.y < CY - 40 ? node.y - 24 : node.y > CY + 40 ? node.y + 30 : node.y + 28;
                return (
                  <motion.g
                    key={node.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${node.label}: ${node.value}`}
                    onMouseEnter={() => setActiveNodeId(node.id)}
                    onMouseLeave={() => setActiveNodeId(null)}
                    onFocus={() => setActiveNodeId(node.id)}
                    onBlur={() => setActiveNodeId(null)}
                    animate={{
                      scale: isActive ? 1.16 : 1,
                      opacity: isDimmed ? 0.32 : 1,
                    }}
                    transition={{ duration: 0.25, ease: CYBER_EASE }}
                    style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                    className="cursor-pointer focus:outline-none"
                  >
                    {isActive && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="23"
                        fill="rgba(134,190,206,0.16)"
                        stroke="#86bece"
                        strokeWidth="1"
                        strokeOpacity="0.65"
                      />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="15"
                      fill={isActive ? '#86bece' : '#0b0d12'}
                      stroke={isActive ? '#86bece' : 'rgba(236,239,243,0.38)'}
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
                  </motion.g>
                );
              })}

              {/* Central Recommendation Hub Node */}
              <motion.g
                animate={{ scale: activeNodeId ? 1.08 : 1 }}
                transition={{ duration: 0.28, ease: CYBER_EASE }}
                style={{ transformOrigin: `${CX}px ${CY}px` }}
              >
                <circle
                  cx={CX}
                  cy={CY}
                  r="34"
                  fill="#060709"
                  stroke={activeNodeId ? '#86bece' : 'rgba(236,239,243,0.45)'}
                  strokeWidth="1.5"
                />
                <circle cx={CX} cy={CY} r="28" fill="none" stroke="rgba(134,190,206,0.38)" strokeWidth="1" strokeDasharray="2 3" />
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
              </motion.g>
            </svg>
          </Tilt3DCard>
        </div>

        {/* Interactive Reason Factor Rows with 3D Hover Lift */}
        <div className="lg:col-span-6 divide-y divide-[#eceff3]/10 border-t border-b border-[#eceff3]/10 perspective-1000">
          {positionedNodes.map((factor) => {
            const isActive = activeNodeId === factor.id;
            const isDimmed = activeNodeId !== null && !isActive;
            return (
              <motion.div
                key={factor.id}
                role="button"
                tabIndex={0}
                onMouseEnter={() => setActiveNodeId(factor.id)}
                onMouseLeave={() => setActiveNodeId(null)}
                onFocus={() => setActiveNodeId(factor.id)}
                onBlur={() => setActiveNodeId(null)}
                whileHover={{ x: 6, rotateX: 3, transition: { duration: 0.2, ease: CYBER_EASE } }}
                className={`py-4 px-3.5 cursor-pointer transition-colors duration-300 focus:outline-none ${
                  isActive
                    ? 'bg-[#86bece]/[0.08] shadow-[inset_2px_0_0_#86bece]'
                    : 'bg-transparent'
                } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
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
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
};

export default ExplainableAI;
