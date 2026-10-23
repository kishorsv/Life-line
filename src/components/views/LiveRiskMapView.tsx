import React from 'react';
import { useApp } from '../../context/AppContext';
import { GISMap } from '../gis/GISMap';
import { DigitalTwin3D } from '../gis/DigitalTwin3D';
import { HistoricalComparisonMode } from '../../types';
import {
  Box,
  History,
  TrendingUp,
  Clock,
  SlidersHorizontal,
  Calendar,
  Layers,
  ChevronRight,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

export const LiveRiskMapView: React.FC = () => {
  const {
    is3DMode,
    setIs3DMode,
    sectors,
    selectedSector,
    setSelectedSector,
    showHistoricalComparison,
    setShowHistoricalComparison,
    historicalComparisonMode,
    setHistoricalComparisonMode,
    historicalTimelineHour,
    setHistoricalTimelineHour,
  } = useApp();

  // Compute city-wide 24h trend statistics from live sectors
  const sectorsWithHist = sectors.filter((s) => s.historical24h);
  const avgDelta = sectorsWithHist.length > 0
    ? +(sectorsWithHist.reduce((acc, s) => acc + (s.riskScore - (s.historical24h?.riskScore ?? s.riskScore)), 0) / sectorsWithHist.length).toFixed(1)
    : 14.0;

  const fastestSurgeSector = [...sectors].sort((a, b) => {
    const deltaA = a.riskScore - (a.historical24h?.riskScore ?? a.riskScore);
    const deltaB = b.riskScore - (b.historical24h?.riskScore ?? b.riskScore);
    return deltaB - deltaA;
  })[0];

  const modes: { id: HistoricalComparisonMode; label: string; desc: string }[] = [
    { id: 'overlay', label: 'Dual Overlay', desc: 'Ghost T-24h boundary overlaid with live footprint' },
    { id: 'delta', label: 'Δ Escalation Velocity', desc: 'Differential heatmap highlighting rapid surges' },
    { id: 'baseline', label: 'T-24h (Yesterday)', desc: 'Pre-surge telemetry baseline' },
    { id: 'live', label: 'Live (Now)', desc: 'Current sensor readings' },
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-3 bg-[#080C14]">
      {/* Top Banner Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span className="font-bold text-white">Full-Scale Geospatial Command Map</span>
          </div>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400 font-mono text-[11px]">Calgary Met Area EPSG:4326</span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400 font-mono text-[11px] hidden sm:inline">51.0447°N, 114.0719°W</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Historical Comparison Button (Core Prompt Feature) */}
          <button
            onClick={() => setShowHistoricalComparison(!showHistoricalComparison)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              showHistoricalComparison
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/80 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/40'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white hover:border-slate-600'
            }`}
            title="Toggle historical risk heatmap comparison from 24 hours ago"
          >
            <History className={`w-3.5 h-3.5 ${showHistoricalComparison ? 'text-amber-400 animate-spin-slow' : 'text-slate-400'}`} />
            <span>{showHistoricalComparison ? 'Historical Comparison: Active' : 'Historical Comparison'}</span>
            <span
              className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                showHistoricalComparison ? 'bg-amber-500/30 text-amber-200' : 'bg-slate-800 text-slate-400'
              }`}
            >
              -24h
            </span>
          </button>

          {/* 3D Digital Twin Switcher */}
          <button
            onClick={() => setIs3DMode(!is3DMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              is3DMode
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>{is3DMode ? 'Switch to 2D Vector Map' : 'Switch to 3D Digital Twin'}</span>
          </button>
        </div>
      </div>

      {/* Historical Trend Progression Sub-Toolbar (Expands when Historical Comparison is active) */}
      {showHistoricalComparison && (
        <div className="mb-2 p-2.5 bg-[#0F172A]/95 border border-amber-500/40 rounded-xl shadow-xl backdrop-blur-md animate-in slide-in-from-top-2 duration-200 text-xs text-slate-200">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Left: Progression Telemetry Metrics */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/15 border border-amber-500/30 rounded-lg text-amber-300 font-semibold">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>24-Hour Trend Progression</span>
              </div>

              <div className="flex items-center gap-2 font-mono text-[11px] text-slate-300">
                <span className="text-slate-400">Baseline:</span>
                <span className="text-cyan-300 font-bold">Yesterday 09:21</span>
                <ChevronRight className="w-3 h-3 text-slate-500" />
                <span className="text-slate-400">Current:</span>
                <span className="text-white font-bold">Today 09:21 (Live)</span>
              </div>

              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-red-500/20 border border-red-500/30 rounded text-red-300 text-[11px] font-mono">
                <TrendingUp className="w-3 h-3 text-red-400" />
                <span>Avg Surge: +{avgDelta} pts (+25.8%)</span>
              </div>

              {fastestSurgeSector && (
                <div className="hidden xl:flex items-center gap-1 text-[11px] text-slate-400">
                  <span>Fastest Surge:</span>
                  <span className="text-amber-300 font-semibold">{fastestSurgeSector.name.split('/')[0]}</span>
                  <span className="text-red-400 font-mono font-bold">
                    (+{fastestSurgeSector.riskScore - (fastestSurgeSector.historical24h?.riskScore ?? 0)} pts)
                  </span>
                </div>
              )}
            </div>

            {/* Right: Overlay Mode Switcher & Timeline Scrubber */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Overlay Mode Selector */}
              <div className="flex items-center bg-slate-900 border border-slate-700 rounded-lg p-0.5">
                {modes.map((m) => {
                  const isActive = historicalComparisonMode === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setHistoricalComparisonMode(m.id)}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title={m.desc}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {/* Interactive Timeline Progression Scrubber */}
              <div className="flex items-center gap-2 px-2.5 py-1 bg-slate-900 border border-slate-700 rounded-lg">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Timeline:</span>
                <input
                  type="range"
                  min="-24"
                  max="0"
                  step="6"
                  value={historicalTimelineHour}
                  onChange={(e) => setHistoricalTimelineHour(Number(e.target.value))}
                  className="w-24 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  title="Scrub timeline from -24h to Now"
                />
                <span className="font-mono text-amber-300 font-bold text-[11px] min-w-[42px] text-right">
                  {historicalTimelineHour === 0 ? 'NOW' : `${historicalTimelineHour}h`}
                </span>
                <button
                  onClick={() => setHistoricalTimelineHour(-24)}
                  className="p-1 hover:text-white text-slate-400 rounded"
                  title="Reset to 24h ago baseline"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Map Rendering Viewport */}
      <div className="flex-1 min-h-[500px]">
        {is3DMode ? <DigitalTwin3D /> : <GISMap />}
      </div>
    </div>
  );
};
