import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { GISMap } from '../gis/GISMap';
import {
  Map,
  Layers,
  Thermometer,
  Droplets,
  Building2,
  AlertTriangle,
  ArrowRight,
  Maximize2,
  Sparkles,
} from 'lucide-react';

export const CommunityRiskMapSection: React.FC = () => {
  const { sectors, setSelectedSector, setActiveTab, setPage } = useApp();
  const [activeLayer, setActiveLayer] = useState<'all' | 'heat' | 'flood'>('all');

  const handleLaunchMap = (sectorId?: string) => {
    if (sectorId) {
      const match = sectors.find((s) => s.id === sectorId);
      if (match) setSelectedSector(match);
    }
    setActiveTab('live-map');
    setPage('dashboard');
  };

  return (
    <section id="risk-map" className="relative px-4 sm:px-8 py-20 bg-[#070B14] border-t border-cyan-500/15">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#ff2a5f]">
                COMMUNITY RISK MAP
              </span>
              <div className="w-8 h-0.5 bg-[#ff2a5f]" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Interactive Digital Twin & Risk Heatmap
            </h2>
            <p className="text-sm text-slate-400 mt-2 max-w-xl">
              Inspect urban micro-climate heat islands, 100-year flood inundation zones, and community vulnerability scores in real time.
            </p>
          </div>

          <button
            onClick={() => handleLaunchMap()}
            className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all shadow-[0_0_20px_rgba(0,210,255,0.3)] flex items-center gap-2 self-start md:self-auto"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Open Fullscreen GIS Command Map</span>
          </button>
        </div>

        {/* Map Container */}
        <div className="rounded-3xl border border-cyan-500/30 bg-[#060D1E] p-3 sm:p-5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden">
          {/* Top Bar inside Map */}
          <div className="flex flex-wrap items-center justify-between pb-3 mb-3 border-b border-cyan-500/20 px-2 gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
              <span className="text-xs font-mono font-bold text-slate-200">
                Calgary Metropolitan Emergency Surface · 5 Sectors Active
              </span>
            </div>

            {/* Quick Sector Selector Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {sectors.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleLaunchMap(s.id)}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-mono text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap"
                >
                  <span className="font-semibold">{s.name}</span>
                  <span
                    className={`ml-1.5 text-[10px] font-bold ${
                      s.category === 'Critical'
                        ? 'text-[#ff2a5f]'
                        : s.category === 'Elevated'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {s.riskScore}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive GIS Map Canvas */}
          <div className="h-[460px] sm:h-[520px] w-full rounded-2xl overflow-hidden border border-cyan-500/20 relative">
            <GISMap />
          </div>

          {/* Bottom Sector Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-3 border-t border-cyan-500/20 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-mono text-slate-400 text-[10px]">HIGHEST RISK SECTOR</div>
                <div className="font-bold text-white mt-0.5">Downtown Core (Urban Heat Island)</div>
              </div>
              <span className="px-2 py-0.5 rounded bg-rose-950/80 border border-rose-500/60 text-[10px] font-mono text-rose-300 font-bold">
                SCORE 88
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-mono text-slate-400 text-[10px]">FLOOD BASIN CREST</div>
                <div className="font-bold text-white mt-0.5">Bow River Floodplain Zone</div>
              </div>
              <span className="px-2 py-0.5 rounded bg-blue-950/80 border border-blue-500/60 text-[10px] font-mono text-blue-300 font-bold">
                +1.85m CREST
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-mono text-slate-400 text-[10px]">POPULATION COVERAGE</div>
                <div className="font-bold text-white mt-0.5">182,100 Residents Monitored</div>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/60 text-[10px] font-mono text-emerald-300 font-bold">
                100% ONLINE
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
