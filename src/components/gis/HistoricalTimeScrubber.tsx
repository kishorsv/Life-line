import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { HistoricalComparisonMode } from '../../types';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Clock,
  TrendingUp,
  Droplets,
  Thermometer,
  Flame,
  AlertTriangle,
  Activity,
  Layers,
  ChevronRight,
  Shield,
  Zap,
} from 'lucide-react';

export interface SnapshotMilestone {
  hour: number;
  timeLabel: string;
  shortLabel: string;
  title: string;
  summary: string;
  cityRiskScore: number;
  riverLevelMeters: number;
  peakLstCelsius: number;
  cadCallCount: number;
  severity: 'NORMAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  iconType: 'baseline' | 'heat' | 'river' | 'flood' | 'grid' | 'live';
}

export const SNAPSHOT_MILESTONES: SnapshotMilestone[] = [
  {
    hour: -24,
    timeLabel: 'Yesterday 09:00',
    shortLabel: '-24h',
    title: 'Pre-Surge Baseline',
    summary: 'Standard municipal conditions. Normal Bow River flow (2.1m) and baseline surface temperature (34.1°C).',
    cityRiskScore: 49,
    riverLevelMeters: 2.1,
    peakLstCelsius: 34.1,
    cadCallCount: 3,
    severity: 'NORMAL',
    iconType: 'baseline',
  },
  {
    hour: -18,
    timeLabel: 'Yesterday 15:00',
    shortLabel: '-18h',
    title: 'Solar Irradiance Peak',
    summary: 'Downtown concrete canyons trap cumulative heat. Asphalt surface temperature rises to 36.8°C.',
    cityRiskScore: 56,
    riverLevelMeters: 2.3,
    peakLstCelsius: 36.8,
    cadCallCount: 5,
    severity: 'ELEVATED',
    iconType: 'heat',
  },
  {
    hour: -12,
    timeLabel: 'Yesterday 21:00',
    shortLabel: '-12h',
    title: 'Upstream Runoff Surge',
    summary: 'Mountain snowpack runoff reaches northern city limits. Bow River rises to 2.9m.',
    cityRiskScore: 63,
    riverLevelMeters: 2.9,
    peakLstCelsius: 32.4,
    cadCallCount: 7,
    severity: 'ELEVATED',
    iconType: 'river',
  },
  {
    hour: -6,
    timeLabel: 'Today 03:00',
    shortLabel: '-6h',
    title: 'Flash Flood Breach Alert',
    summary: 'River crest hits 3.7m. 4th St Underpass submersed (0.9m depth). HAZMAT & Police units barricade corridor.',
    cityRiskScore: 74,
    riverLevelMeters: 3.7,
    peakLstCelsius: 28.5,
    cadCallCount: 9,
    severity: 'HIGH',
    iconType: 'flood',
  },
  {
    hour: -3,
    timeLabel: 'Today 06:00',
    shortLabel: '-3h',
    title: 'Grid Stress & Heat Spike',
    summary: 'Morning commute begins under high humidity. Industrial transformer feeder trips; cooling center water pressure drops.',
    cityRiskScore: 81,
    riverLevelMeters: 4.0,
    peakLstCelsius: 35.2,
    cadCallCount: 11,
    severity: 'CRITICAL',
    iconType: 'grid',
  },
  {
    hour: 0,
    timeLabel: 'Today 09:21 (LIVE)',
    shortLabel: 'NOW',
    title: 'Multi-Hazard Emergency',
    summary: 'Critical compound crisis: Bow River cresting at 4.2m, 3 transit heat exhaustion cases, multiple road closures.',
    cityRiskScore: 88,
    riverLevelMeters: 4.2,
    peakLstCelsius: 38.6,
    cadCallCount: 14,
    severity: 'CRITICAL',
    iconType: 'live',
  },
];

export const HistoricalTimeScrubber: React.FC = () => {
  const {
    historicalTimelineHour,
    setHistoricalTimelineHour,
    showHistoricalComparison,
    setShowHistoricalComparison,
    historicalComparisonMode,
    setHistoricalComparisonMode,
    sectors,
  } = useApp();

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 2 | 4>(1);
  const [hoveredMilestone, setHoveredMilestone] = useState<SnapshotMilestone | null>(null);
  const timerRef = useRef<number | null>(null);

  // Auto-activate historical comparison when user interacts with the timeline
  const ensureComparisonActive = () => {
    if (!showHistoricalComparison) {
      setShowHistoricalComparison(true);
    }
  };

  // Interpolate current telemetry based on scrubbed hour (-24 to 0)
  const tFactor = Math.max(0, Math.min(1, (historicalTimelineHour + 24) / 24));
  const currentRiskScore = Math.round(49 + (88 - 49) * tFactor);
  const currentRiverLevel = +(2.1 + (4.2 - 2.1) * tFactor).toFixed(1);
  const currentPeakLst = +(34.1 + (38.6 - 34.1) * tFactor).toFixed(1);
  const currentCadCalls = Math.round(3 + (14 - 3) * tFactor);

  // Playback loop
  useEffect(() => {
    if (isPlaying) {
      ensureComparisonActive();
      const intervalMs = playbackSpeed === 1 ? 1000 : playbackSpeed === 2 ? 500 : 250;

      timerRef.current = window.setInterval(() => {
        setHistoricalTimelineHour((prev: number) => {
          if (prev >= 0) {
            // Loop back to -24h or pause
            return -24;
          }
          return Math.min(0, prev + 1);
        });
      }, intervalMs);
    } else {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, playbackSpeed]);

  const togglePlay = () => {
    ensureComparisonActive();
    if (historicalTimelineHour >= 0 && !isPlaying) {
      setHistoricalTimelineHour(-24);
    }
    setIsPlaying(!isPlaying);
  };

  const handleStep = (delta: number) => {
    ensureComparisonActive();
    setIsPlaying(false);
    setHistoricalTimelineHour((prev: number) => Math.max(-24, Math.min(0, prev + delta)));
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    ensureComparisonActive();
    setIsPlaying(false);
    setHistoricalTimelineHour(Number(e.target.value));
  };

  const handleMilestoneClick = (milestone: SnapshotMilestone) => {
    ensureComparisonActive();
    setIsPlaying(false);
    setHistoricalTimelineHour(milestone.hour);
  };

  // Find nearest milestone for highlighting
  const activeMilestone = SNAPSHOT_MILESTONES.reduce((prev, curr) => {
    return Math.abs(curr.hour - historicalTimelineHour) < Math.abs(prev.hour - historicalTimelineHour)
      ? curr
      : prev;
  });

  // Format current hour display label
  const getHourDisplayLabel = () => {
    if (historicalTimelineHour === 0) return 'NOW · LIVE SNAPSHOT';
    if (historicalTimelineHour === -24) return 'YESTERDAY 09:00 (-24h BASELINE)';
    const hoursAgo = Math.abs(historicalTimelineHour);
    return `T-${hoursAgo}h SNAPSHOT (${activeMilestone.timeLabel})`;
  };

  // Hour tick marks for every 3 hours
  const hoursList = [-24, -21, -18, -15, -12, -9, -6, -3, 0];

  return (
    <div className="w-full bg-[#090D16]/95 border-t border-slate-800 p-2.5 sm:p-3 shadow-2xl backdrop-blur-md z-30 select-none">
      {/* Top Header Row of the Timeline: Live Telemetry HUD & Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800/80 text-xs font-mono">
        {/* Left: Playback & Timeline Controls */}
        <div className="flex items-center gap-2">
          {/* Play/Pause Button */}
          <button
            onClick={togglePlay}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              isPlaying
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25 ring-2 ring-amber-400'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md'
            }`}
            title={isPlaying ? 'Pause Timeline Animation' : 'Play Historical Progression Timeline'}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>PLAY REPLAY</span>
              </>
            )}
          </button>

          {/* Step Controls */}
          <div className="flex items-center bg-slate-900 border border-slate-700 rounded-lg p-0.5">
            <button
              onClick={() => handleStep(-1)}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded transition-colors"
              title="Step Back 1 Hour"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleStep(1)}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded transition-colors"
              title="Step Forward 1 Hour"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                ensureComparisonActive();
                setIsPlaying(false);
                setHistoricalTimelineHour(-24);
              }}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded transition-colors"
              title="Reset to 24h Baseline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Speed Selector */}
          <div className="hidden sm:flex items-center bg-slate-900 border border-slate-700 rounded-lg p-0.5 text-[11px]">
            {([1, 2, 4] as (1 | 2 | 4)[]).map((spd) => (
              <button
                key={spd}
                onClick={() => setPlaybackSpeed(spd)}
                className={`px-2 py-0.5 rounded font-bold transition-all ${
                  playbackSpeed === spd
                    ? 'bg-slate-700 text-cyan-300 shadow-xs'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          {/* Current Scrubbed Snapshot Title Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-900/90 border border-slate-700 rounded-lg">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-white font-bold text-xs">{getHourDisplayLabel()}</span>
            {historicalTimelineHour !== 0 && (
              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                HISTORICAL REPLAY
              </span>
            )}
          </div>
        </div>

        {/* Right: Dynamic Snapshot Telemetry Readouts (Live interpolated) */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px]">
          {/* City Average Risk */}
          <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-900/80 border border-slate-800 rounded-md">
            <Activity className="w-3.5 h-3.5 text-red-400" />
            <span className="text-slate-400">City Risk:</span>
            <span className="font-bold text-red-400">{currentRiskScore}/100</span>
            <span className="text-[10px] text-slate-500">
              ({currentRiskScore >= 49 ? `+${currentRiskScore - 49}` : currentRiskScore - 49} pts)
            </span>
          </div>

          {/* Bow River Level */}
          <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-900/80 border border-slate-800 rounded-md">
            <Droplets className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-slate-400">River Gauge:</span>
            <span className="font-bold text-blue-400">{currentRiverLevel}m</span>
            <span className="text-[10px] text-slate-500">
              (+{(currentRiverLevel - 2.1).toFixed(1)}m crest)
            </span>
          </div>

          {/* Peak LST Surface Temp */}
          <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-900/80 border border-slate-800 rounded-md">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Peak LST:</span>
            <span className="font-bold text-amber-300">{currentPeakLst}°C</span>
          </div>

          {/* CAD Incident Volume */}
          <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-900/80 border border-slate-800 rounded-md">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            <span className="text-slate-400">CAD Calls:</span>
            <span className="font-bold text-rose-300">{currentCadCalls} active</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Timeline Scrubber Bar with Event Milestones */}
      <div className="relative pt-1 pb-1">
        {/* Hovered / Active Milestone Detail Card (Floats above when hovering a milestone pin) */}
        {hoveredMilestone && (
          <div
            className="absolute bottom-14 bg-[#0F172A] border border-amber-500/60 p-2.5 rounded-xl shadow-2xl text-xs z-40 max-w-xs transition-all pointer-events-none"
            style={{
              left: `${((hoveredMilestone.hour + 24) / 24) * 88 + 6}%`,
              transform: 'translateX(-50%)',
            }}
          >
            <div className="flex items-center justify-between pb-1 mb-1 border-b border-slate-700">
              <span className="font-bold text-white font-mono">{hoveredMilestone.title}</span>
              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono text-[9px] font-bold">
                {hoveredMilestone.shortLabel}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{hoveredMilestone.summary}</p>
            <div className="grid grid-cols-3 gap-1.5 mt-2 pt-1.5 border-t border-slate-800 text-[10px] font-mono">
              <div>
                <span className="text-slate-500">Risk: </span>
                <span className="text-red-400 font-bold">{hoveredMilestone.cityRiskScore}</span>
              </div>
              <div>
                <span className="text-slate-500">River: </span>
                <span className="text-blue-400 font-bold">{hoveredMilestone.riverLevelMeters}m</span>
              </div>
              <div>
                <span className="text-slate-500">LST: </span>
                <span className="text-amber-300 font-bold">{hoveredMilestone.peakLstCelsius}°C</span>
              </div>
            </div>
          </div>
        )}

        {/* Milestone Pins Layer */}
        <div className="relative w-full h-8 flex items-center px-2">
          {SNAPSHOT_MILESTONES.map((milestone) => {
            const leftPct = ((milestone.hour + 24) / 24) * 100;
            const isNearActive = Math.abs(historicalTimelineHour - milestone.hour) <= 1;

            return (
              <div
                key={milestone.hour}
                className="absolute -top-1 flex flex-col items-center cursor-pointer group -translate-x-1/2 z-20"
                style={{ left: `${leftPct}%` }}
                onClick={() => handleMilestoneClick(milestone)}
                onMouseEnter={() => setHoveredMilestone(milestone)}
                onMouseLeave={() => setHoveredMilestone(null)}
              >
                {/* Milestone Pin Icon Badge */}
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${
                    isNearActive
                      ? 'bg-amber-500 text-slate-950 border-white shadow-lg shadow-amber-500/50 scale-125'
                      : milestone.severity === 'CRITICAL'
                      ? 'bg-red-500/80 text-white border-red-400 group-hover:scale-110'
                      : milestone.severity === 'HIGH'
                      ? 'bg-amber-600/80 text-white border-amber-400 group-hover:scale-110'
                      : 'bg-slate-800 text-slate-300 border-slate-600 group-hover:border-cyan-400'
                  }`}
                  title={`${milestone.title} (${milestone.shortLabel})`}
                >
                  {milestone.iconType === 'baseline' ? (
                    <Clock className="w-3 h-3" />
                  ) : milestone.iconType === 'heat' ? (
                    <Flame className="w-3 h-3" />
                  ) : milestone.iconType === 'river' ? (
                    <Droplets className="w-3 h-3" />
                  ) : milestone.iconType === 'flood' ? (
                    <AlertTriangle className="w-3 h-3" />
                  ) : milestone.iconType === 'grid' ? (
                    <Zap className="w-3 h-3" />
                  ) : (
                    <Activity className="w-3 h-3" />
                  )}
                </div>

                {/* Milestone Event Short Tag */}
                <span
                  className={`text-[9px] font-mono mt-1 transition-colors whitespace-nowrap ${
                    isNearActive ? 'text-amber-300 font-bold' : 'text-slate-400 group-hover:text-white'
                  }`}
                >
                  {milestone.shortLabel}
                </span>
              </div>
            );
          })}
        </div>

        {/* Scrubber Range Input & Gradient Track */}
        <div className="relative mt-2 px-2">
          {/* Track Gradient Background */}
          <div className="h-3 w-full rounded-full bg-slate-900 border border-slate-700/80 relative overflow-hidden">
            {/* Multi-Hazard Progression Fill Gradient */}
            <div
              className="h-full bg-gradient-to-r from-teal-500 via-amber-400 to-rose-600 rounded-full transition-all duration-75"
              style={{ width: `${tFactor * 100}%` }}
            />
          </div>

          {/* Actual Native Range Input overlaid transparently */}
          <input
            type="range"
            min="-24"
            max="0"
            step="1"
            value={historicalTimelineHour}
            onChange={handleSliderChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-30"
            title="Drag to scrub dynamically through 24-hour historical risk snapshots"
          />

          {/* Interactive Thumb Indicator on the track */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none transition-all duration-75 z-20 flex flex-col items-center"
            style={{ left: `calc(8px + (100% - 16px) * ${tFactor})` }}
          >
            <div className="w-5 h-5 rounded-full bg-white border-2 border-amber-500 shadow-xl shadow-amber-500/80 flex items-center justify-center animate-pulse">
              <div className="w-2 h-2 rounded-full bg-amber-500" />
            </div>
          </div>
        </div>

        {/* Bottom Time Axis Labels */}
        <div className="relative w-full h-4 mt-1 px-2 flex justify-between text-[10px] font-mono text-slate-500">
          {hoursList.map((hr) => (
            <span
              key={hr}
              className={`transition-colors cursor-pointer hover:text-slate-200 ${
                historicalTimelineHour === hr ? 'text-cyan-300 font-bold' : ''
              }`}
              onClick={() => {
                ensureComparisonActive();
                setIsPlaying(false);
                setHistoricalTimelineHour(hr);
              }}
            >
              {hr === 0 ? 'NOW' : `${hr}h`}
            </span>
          ))}
        </div>
      </div>

      {/* Quick Snapshot Milestone Shortcuts Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-800/80 text-[11px] font-mono">
        <div className="flex items-center gap-1.5 text-slate-400">
          <span className="text-[10px] uppercase font-bold text-slate-500">Jump to Milestone:</span>
          {SNAPSHOT_MILESTONES.map((m) => (
            <button
              key={m.hour}
              onClick={() => handleMilestoneClick(m)}
              className={`px-2 py-0.5 rounded text-[10px] transition-all ${
                historicalTimelineHour === m.hour
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
              }`}
            >
              {m.title.split(' ')[0]} ({m.shortLabel})
            </button>
          ))}
        </div>

        {/* Historical Overlay Mode quick pills */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase font-bold text-slate-500">Overlay:</span>
          {(['overlay', 'delta', 'baseline', 'live'] as HistoricalComparisonMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => {
                ensureComparisonActive();
                setHistoricalComparisonMode(mode);
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${
                historicalComparisonMode === mode
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {mode === 'overlay' ? 'Dual Overlay' : mode === 'delta' ? 'Δ Surge Velocity' : mode === 'baseline' ? 'T-24h' : 'Live'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
