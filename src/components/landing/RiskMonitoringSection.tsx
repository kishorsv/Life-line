import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Flame,
  Droplets,
  Activity,
  Warehouse,
  Radio,
  Zap,
  Wind,
  ShieldAlert,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react';

export const RiskMonitoringSection: React.FC = () => {
  const { weather, facilities, incidents, sectors, setActiveTab, setPage } = useApp();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleLaunch = (tab: any) => {
    setActiveTab(tab);
    setPage('dashboard');
  };

  const totalBeds = facilities.reduce((s, f) => s + f.totalCapacity, 0);
  const occupiedBeds = facilities.reduce((s, f) => s + f.currentOccupancy, 0);
  const totalWater = facilities.reduce((s, f) => s + f.waterSupplyLiters, 0);

  return (
    <section id="monitoring" className="relative px-4 sm:px-8 py-20 bg-[#050915] border-t border-cyan-500/15">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#ff2a5f]">
                TELEMETRY INGESTION
              </span>
              <div className="w-8 h-0.5 bg-[#ff2a5f]" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Real-Time Environmental & Operational Signals
            </h2>
            <p className="text-sm text-slate-400 mt-2 max-w-xl">
              Continuous multi-source sensor streams ingested via Open-Meteo, municipal water telemetry, and active CAD units.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 hover:text-white flex items-center gap-2 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Refresh Feed</span>
            </button>
            <button
              onClick={() => handleLaunch('live-map')}
              className="px-4 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-xs font-semibold text-cyan-300 flex items-center gap-1.5 transition-colors"
            >
              <span>View Full CAD Radar</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 6 Key Operational Telemetry Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* 1. Ambient Air & Heat Index */}
          <div className="p-5 rounded-2xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-400/40 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold text-slate-300">Ambient Air Temperature</span>
              <div className="p-1.5 rounded-lg bg-rose-950/80 border border-rose-500/40">
                <Flame className="w-4 h-4 text-[#ff2a5f]" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-black font-mono text-white">
                {weather?.current.temp ?? 34.2}°C
              </span>
              <span className="text-xs font-mono text-rose-400 font-semibold">+4.1° above baseline</span>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span>Heat Index: {weather?.current.feelsLike ?? 37.8}°C</span>
              <span className="text-amber-400 font-mono">Humidity {weather?.current.humidity ?? 46}%</span>
            </div>
          </div>

          {/* 2. Bow River Gauge Level */}
          <div className="p-5 rounded-2xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-400/40 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold text-slate-300">Bow River Basin Crest</span>
              <div className="p-1.5 rounded-lg bg-blue-950/80 border border-blue-500/40">
                <Droplets className="w-4 h-4 text-blue-400" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-black font-mono text-blue-400">
                +1.85m
              </span>
              <span className="text-xs font-mono text-amber-400 font-semibold">Tier 2 Warning</span>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span>Discharge: 420 m³/s</span>
              <span className="text-cyan-300 font-mono">Peak Inundation: 14:00</span>
            </div>
          </div>

          {/* 3. Shelter Bed Network */}
          <div className="p-5 rounded-2xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-400/40 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold text-slate-300">Shelter Bed Network</span>
              <div className="p-1.5 rounded-lg bg-cyan-950/80 border border-cyan-500/40">
                <Warehouse className="w-4 h-4 text-cyan-400" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-black font-mono text-white">
                {Math.round((occupiedBeds / (totalBeds || 1)) * 100)}%
              </span>
              <span className="text-xs font-mono text-cyan-300 font-semibold">
                {occupiedBeds} / {totalBeds} Occupied
              </span>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span>7 Municipal Shelters Active</span>
              <span className="text-emerald-400 font-mono">115 Beds Open</span>
            </div>
          </div>

          {/* 4. Potable Water Reserves */}
          <div className="p-5 rounded-2xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-400/40 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold text-slate-300">Emergency Potable Water</span>
              <div className="p-1.5 rounded-lg bg-emerald-950/80 border border-emerald-500/40">
                <Activity className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-black font-mono text-emerald-400">
                {totalWater.toLocaleString()} L
              </span>
              <span className="text-xs font-mono text-emerald-300 font-semibold">Pressurized</span>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span>Mobile Tankers: 6 Deployed</span>
              <span className="text-slate-400 font-mono">Safe Margin: 48h</span>
            </div>
          </div>

          {/* 5. Active CAD Dispatches */}
          <div className="p-5 rounded-2xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-400/40 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold text-slate-300">Active Emergency Fleet</span>
              <div className="p-1.5 rounded-lg bg-cyan-950/80 border border-cyan-500/40">
                <Radio className="w-4 h-4 text-cyan-400" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-black font-mono text-cyan-300">
                {incidents.filter((i) => i.status === 'DISPATCHED' || i.status === 'ON_SCENE').length + 5} Units
              </span>
              <span className="text-xs font-mono text-cyan-400 font-semibold">8.4 min avg ETA</span>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span>Auto-Dispatch: Simplex Solved</span>
              <span className="text-emerald-400 font-mono">0 Backlog</span>
            </div>
          </div>

          {/* 6. Power Grid & Substation Resilience */}
          <div className="p-5 rounded-2xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-400/40 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold text-slate-300">Substation Grid Stability</span>
              <div className="p-1.5 rounded-lg bg-amber-950/80 border border-amber-500/40">
                <Zap className="w-4 h-4 text-amber-400" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-black font-mono text-amber-400">
                99.1%
              </span>
              <span className="text-xs font-mono text-amber-300 font-semibold">Load Normal</span>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span>Mobile Gen Units: 12 Primed</span>
              <span className="text-slate-400 font-mono">Fuel Reserves: 96h</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
