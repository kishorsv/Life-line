import React, { useState, useMemo } from 'react';
import { SectorData } from '../../types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
  Area,
  ComposedChart,
} from 'recharts';
import {
  TrendingUp,
  AlertTriangle,
  Clock,
  Flame,
  Droplets,
  Activity,
  Layers,
  Sparkles,
} from 'lucide-react';

interface PredictiveRiskTrendChartProps {
  sector: SectorData;
}

export interface HourlyRiskProjection {
  hourOffset: number;
  timeLabel: string;
  compositeRisk: number;
  heatRisk: number;
  floodRisk: number;
  threshold: number;
  driverSummary: string;
}

export const PredictiveRiskTrendChart: React.FC<PredictiveRiskTrendChartProps> = ({ sector }) => {
  const [activeMetric, setActiveMetric] = useState<'composite' | 'all' | 'heat' | 'flood'>('composite');

  // Generate scientifically grounded 24-hour forward projection based on sector drivers
  const projectionData: HourlyRiskProjection[] = useMemo(() => {
    const isDowntown = sector.id === 'SEC-DOWNTOWN';
    const isRiverbed = sector.id === 'SEC-RIVERBED';
    const isIndustrial = sector.id === 'SEC-EASTIND';
    const isSouthRes = sector.id === 'SEC-SOUTHRES';

    // Base values from current sector
    const baseRisk = sector.riskScore;
    const baseHeat = sector.heatRisk;
    const baseFlood = sector.floodRisk;

    const hours = [0, 3, 6, 9, 12, 15, 18, 21, 24];

    return hours.map((h) => {
      // 1. Heat Cycle Modulation (solar peak at +6h afternoon, minimum at +18h dawn)
      // High BBC coverage and low NDVI causes sustained nighttime heat retention
      const heatThermalRetention = (sector.bbcCoverage / 100) * 8;
      const diurnalSine = Math.sin(((h - 2) / 24) * 2 * Math.PI); // peak ~6h-8h
      const heatDelta = Math.round(diurnalSine * 12 + (h > 6 ? heatThermalRetention : 0));
      const projectedHeat = Math.max(10, Math.min(100, baseHeat + (isDowntown || isIndustrial ? heatDelta * 1.2 : heatDelta)));

      // 2. Flood Hydrograph Modulation (mountain runoff crest wave peaks at +12h to +16h)
      const floodSurgeFactor = isRiverbed
        ? Math.sin(((h - 6) / 18) * Math.PI) * 16 // Riverbed peaks heavily at +15h
        : Math.sin(((h - 6) / 20) * Math.PI) * 6;
      const projectedFlood = Math.max(10, Math.min(100, Math.round(baseFlood + (h >= 3 && h <= 21 ? Math.max(0, floodSurgeFactor) : -2))));

      // 3. Composite Risk Calculation
      const heatWeight = isDowntown || isIndustrial ? 0.65 : 0.45;
      const floodWeight = isRiverbed ? 0.70 : 0.35;
      const normalizedComposite = Math.round(
        (projectedHeat * heatWeight + projectedFlood * floodWeight) / (heatWeight + floodWeight)
      );

      // 4. Time Labels and Narrative Driver Note
      const timeLabel = h === 0 ? 'Now' : `+${h}h`;
      let driverSummary = 'Baseline hazard conditions';
      if (h <= 3) {
        driverSummary = 'Current CAD call volume and active dispatch load';
      } else if (h <= 9) {
        driverSummary = isRiverbed
          ? 'Early stormwater drainage backflow along lowlands'
          : 'Peak solar irradiance & concrete canyon thermal trapping (+38.6°C LST)';
      } else if (h <= 18) {
        driverSummary = isRiverbed
          ? 'Upstream Bow River snowmelt crest arrival (Peak Gauge 4.2m)'
          : 'Cumulative surface heat dissipation deficit in senior residential blocks';
      } else {
        driverSummary = 'Next-day morning commute thermal and runoff stabilization';
      }

      return {
        hourOffset: h,
        timeLabel,
        compositeRisk: normalizedComposite,
        heatRisk: Math.round(projectedHeat),
        floodRisk: Math.round(projectedFlood),
        threshold: 80, // Critical threshold reference line
        driverSummary,
      };
    });
  }, [sector]);

  // Derived peak prediction stats
  const peakProjection = useMemo(() => {
    return projectionData.reduce((prev, curr) => (curr.compositeRisk > prev.compositeRisk ? curr : prev));
  }, [projectionData]);

  const riskDelta24h = projectionData[projectionData.length - 1].compositeRisk - projectionData[0].compositeRisk;
  const isBreachingThreshold = peakProjection.compositeRisk >= 80;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 text-xs mb-4 select-none">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2.5">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-bold text-white text-xs">24-Hour Projected Risk Evolution</span>
        </div>
        <span className="text-[10px] font-mono text-cyan-400">AI Predictive Model</span>
      </div>

      {/* Metric Selector Tabs */}
      <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 mb-2.5 text-[11px] font-mono">
        <button
          onClick={() => setActiveMetric('composite')}
          className={`flex-1 py-1 rounded text-center font-semibold transition-all ${
            activeMetric === 'composite'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-xs'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Composite
        </button>
        <button
          onClick={() => setActiveMetric('all')}
          className={`flex-1 py-1 rounded text-center font-semibold transition-all ${
            activeMetric === 'all'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-xs'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          All Drivers
        </button>
        <button
          onClick={() => setActiveMetric('heat')}
          className={`flex-1 py-1 rounded text-center font-semibold transition-all ${
            activeMetric === 'heat'
              ? 'bg-red-500/20 text-red-300 border border-red-500/40 shadow-xs'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Heat
        </button>
        <button
          onClick={() => setActiveMetric('flood')}
          className={`flex-1 py-1 rounded text-center font-semibold transition-all ${
            activeMetric === 'flood'
              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 shadow-xs'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Flood
        </button>
      </div>

      {/* Recharts Predictive Trend Line Graph */}
      <div className="w-full h-44 mb-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={projectionData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="compositeRiskGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="heatRiskGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />

            <XAxis
              dataKey="timeLabel"
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
              tick={{ fill: '#94a3b8', fontFamily: 'monospace' }}
            />

            <YAxis
              domain={[0, 100]}
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
              tick={{ fill: '#94a3b8', fontFamily: 'monospace' }}
              ticks={[0, 25, 50, 75, 100]}
            />

            {/* Critical Threshold Warning Reference Line */}
            <ReferenceLine
              y={80}
              stroke="#ef4444"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{
                value: 'CRITICAL (80)',
                fill: '#ef4444',
                fontSize: 9,
                position: 'insideTopRight',
                fontFamily: 'monospace',
              }}
            />

            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as HourlyRiskProjection;
                  return (
                    <div className="bg-[#090D16]/95 border border-slate-700 p-2 rounded-lg shadow-xl text-xs font-mono backdrop-blur-md max-w-[210px]">
                      <div className="flex items-center justify-between pb-1 border-b border-slate-800 mb-1">
                        <span className="font-bold text-white">{label} Forecast</span>
                        <span className="text-[10px] text-cyan-400 font-bold">
                          {data.compositeRisk} / 100
                        </span>
                      </div>
                      <div className="space-y-0.5 text-[10px]">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Composite Risk:</span>
                          <span className="font-bold text-cyan-300">{data.compositeRisk}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Heat Exposure:</span>
                          <span className="font-bold text-red-400">{data.heatRisk}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Flood Threat:</span>
                          <span className="font-bold text-blue-400">{data.floodRisk}%</span>
                        </div>
                      </div>
                      <div className="mt-1.5 pt-1 border-t border-slate-800 text-[9px] text-slate-300 font-sans leading-tight">
                        {data.driverSummary}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            {/* Metric Layer: Composite Area & Line */}
            {(activeMetric === 'composite' || activeMetric === 'all') && (
              <Area
                type="monotone"
                dataKey="compositeRisk"
                name="Composite Risk"
                stroke="#06b6d4"
                strokeWidth={2.5}
                fill="url(#compositeRiskGradient)"
                dot={{ r: 2.5, fill: '#06b6d4', stroke: '#ffffff', strokeWidth: 1 }}
                activeDot={{ r: 5, fill: '#38bdf8', stroke: '#080c14', strokeWidth: 2 }}
              />
            )}

            {/* Metric Layer: Heat Exposure Line */}
            {(activeMetric === 'heat' || activeMetric === 'all') && (
              <Line
                type="monotone"
                dataKey="heatRisk"
                name="Heat Exposure"
                stroke="#ef4444"
                strokeWidth={activeMetric === 'heat' ? 2.5 : 1.5}
                strokeDasharray={activeMetric === 'all' ? '4 3' : 'none'}
                dot={activeMetric === 'heat' ? { r: 2.5, fill: '#ef4444' } : false}
                activeDot={{ r: 4.5, fill: '#ef4444' }}
              />
            )}

            {/* Metric Layer: Flood Threat Line */}
            {(activeMetric === 'flood' || activeMetric === 'all') && (
              <Line
                type="monotone"
                dataKey="floodRisk"
                name="Flood Threat"
                stroke="#38bdf8"
                strokeWidth={activeMetric === 'flood' ? 2.5 : 1.5}
                strokeDasharray={activeMetric === 'all' ? '3 3' : 'none'}
                dot={activeMetric === 'flood' ? { r: 2.5, fill: '#38bdf8' } : false}
                activeDot={{ r: 4.5, fill: '#38bdf8' }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Projection Telemetry Readout Grid */}
      <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-2 border-t border-slate-800/80">
        <div className="p-1.5 bg-slate-950/60 rounded border border-slate-800">
          <span className="text-slate-500 block">Peak Forecast:</span>
          <span className="font-bold text-white text-xs">
            {peakProjection.compositeRisk}
            <span className="text-slate-500 text-[10px] font-normal">/100 at {peakProjection.timeLabel}</span>
          </span>
        </div>

        <div className="p-1.5 bg-slate-950/60 rounded border border-slate-800">
          <span className="text-slate-500 block">24h Escalation Delta:</span>
          <span
            className={`font-bold text-xs ${
              riskDelta24h > 0 ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            {riskDelta24h >= 0 ? `+${riskDelta24h}` : riskDelta24h} pts
          </span>
        </div>
      </div>

      {/* Threshold Warning Banner */}
      {isBreachingThreshold && (
        <div className="mt-2 p-1.5 bg-red-500/15 border border-red-500/30 rounded flex items-center gap-1.5 text-[10px] text-red-300">
          <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
          <span>
            Projected breach of Critical Level ({peakProjection.compositeRisk}/100) at {peakProjection.timeLabel}. Pre-deployment advised.
          </span>
        </div>
      )}
    </div>
  );
};
