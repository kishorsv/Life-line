import React from 'react';
import { useApp } from '../../context/AppContext';
import { GISMap } from '../gis/GISMap';
import { DigitalTwin3D } from '../gis/DigitalTwin3D';
import {
  Flame,
  Droplets,
  HeartPulse,
  AlertTriangle,
  Radio,
  Clock,
  Wind,
  Navigation,
  Sparkles,
  Shield,
  Layers,
  ChevronRight,
} from 'lucide-react';

export const OverviewView: React.FC = () => {
  const {
    incidents,
    selectedIncident,
    setSelectedIncident,
    weather,
    is3DMode,
    setIsExplainModalOpen,
    setActiveTab,
  } = useApp();

  return (
    <div className="flex-1 flex flex-col xl:flex-row h-full overflow-hidden p-3 gap-3 bg-[#080C14]">
      {/* Left Column: Active Incidents CAD Stream (inspired by CrisisOps & Prepared screenshots) */}
      <div className="w-full xl:w-72 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col shrink-0 overflow-hidden">
        <div className="p-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-red-500 animate-pulse" />
            <span className="font-bold text-white text-xs">Active Incidents Queue</span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-red-600/20 text-red-400 font-mono text-[10px] font-bold border border-red-500/30">
            {incidents.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {incidents.map((inc) => {
            const isSelected = selectedIncident?.id === inc.id;
            const isCritical = inc.severity === 'CRITICAL';

            return (
              <div
                key={inc.id}
                onClick={() => setSelectedIncident(inc)}
                className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-slate-800/90 border-cyan-500 shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-900 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    {inc.category.includes('Heat') ? (
                      <Flame className="w-3.5 h-3.5 text-red-400" />
                    ) : inc.category.includes('Flood') ? (
                      <Droplets className="w-3.5 h-3.5 text-blue-400" />
                    ) : inc.category.includes('Power') ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    ) : (
                      <HeartPulse className="w-3.5 h-3.5 text-cyan-400" />
                    )}
                    <span className="font-bold text-white text-[11px] truncate max-w-[130px]">{inc.category}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">{inc.reportedAt}</span>
                </div>

                <div className="text-slate-300 font-medium text-[11px] line-clamp-1">{inc.title}</div>
                <div className="text-slate-400 text-[10px] mt-1 font-mono truncate">{inc.address}</div>

                <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-800/80 text-[10px] font-mono">
                  <span
                    className={`px-1.5 py-0.2 rounded font-semibold ${
                      inc.status === 'ON_SCENE'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : inc.status === 'DISPATCHED'
                        ? 'bg-cyan-500/20 text-cyan-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {inc.status}
                  </span>
                  <span className="text-slate-400">{inc.assignedUnit || 'No unit assigned'}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-2 border-t border-slate-800 text-center">
          <button
            onClick={() => setActiveTab('incidents')}
            className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <span>View Full CAD Dispatch Log</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Central Map Canvas (GIS Vector or Three.js 3D Digital Twin) */}
      <div className="flex-1 flex flex-col min-h-[460px] h-full">
        {is3DMode ? <DigitalTwin3D /> : <GISMap />}
      </div>

      {/* Right Column: Tactical Weather & Responders Dispatch (inspired by CrisisOps & Sharp screenshots) */}
      <div className="w-full xl:w-72 flex flex-col gap-3 shrink-0 overflow-y-auto">
        {/* Weather & Hazard Intelligence Card */}
        <div className="bg-[#090D16] border border-slate-800 rounded-xl p-3 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
            <span className="font-bold text-white text-xs">Weather & Hazard Signals</span>
            <span className="font-mono text-[10px] text-cyan-400">Open-Meteo Live</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Rainfall</span>
                <Droplets className="w-3 h-3 text-blue-400" />
              </div>
              <div className="font-mono font-bold text-white text-sm mt-0.5">
                {weather?.current.precipitation ?? 12.5} mm/hr
              </div>
              <span className="text-[9px] text-amber-400 font-mono">Storm Cell in 23m</span>
            </div>

            <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Flood Risk</span>
                <Shield className="w-3 h-3 text-red-400" />
              </div>
              <div className="font-mono font-bold text-red-400 text-sm mt-0.5">Level 2</div>
              <span className="text-[9px] text-red-400 font-mono">Bow River Rising</span>
            </div>

            <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Heat Index</span>
                <Flame className="w-3 h-3 text-red-400" />
              </div>
              <div className="font-mono font-bold text-white text-sm mt-0.5">
                {weather?.current.temp ?? 34}°C
              </div>
              <span className="text-[9px] text-red-400 font-mono">Peak Forecast 37°C</span>
            </div>

            <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Wind Gust</span>
                <Wind className="w-3 h-3 text-cyan-400" />
              </div>
              <div className="font-mono font-bold text-white text-sm mt-0.5">
                {weather?.current.windSpeed ?? 24} km/h
              </div>
              <span className="text-[9px] text-slate-400 font-mono">WNW Gusting</span>
            </div>
          </div>
        </div>

        {/* Responders Deployment Quick Status */}
        <div className="bg-[#090D16] border border-slate-800 rounded-xl p-3 text-xs flex-1">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
            <span className="font-bold text-white text-xs">Emergency Fleet Status</span>
            <span className="font-mono text-[10px] text-emerald-400">3 Avail · 5 Deployed</span>
          </div>

          <div className="space-y-2 font-mono text-[11px]">
            <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-between">
              <div>
                <span className="font-bold text-white">RESCUE-04 / Medic-02</span>
                <div className="text-[10px] text-slate-400">Downtown 7th Ave SW</div>
              </div>
              <span className="px-1.5 py-0.5 bg-cyan-500/20 text-cyan-300 rounded text-[9px] font-bold">
                EN ROUTE (3m)
              </span>
            </div>

            <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-between">
              <div>
                <span className="font-bold text-white">HAZMAT-01 / Police Unit 14</span>
                <div className="text-[10px] text-slate-400">Riverbed Underpass</div>
              </div>
              <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[9px] font-bold">
                ON SCENE
              </span>
            </div>

            <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-between">
              <div>
                <span className="font-bold text-white">Tanker-05 (10,000L Water)</span>
                <div className="text-[10px] text-slate-400">Centre St Corridor</div>
              </div>
              <span className="px-1.5 py-0.5 bg-cyan-500/20 text-cyan-300 rounded text-[9px] font-bold">
                DISPATCHED
              </span>
            </div>
          </div>

          {/* AI Immediate Recommendation Box */}
          <div className="mt-3 p-2.5 bg-slate-900/90 border border-cyan-500/30 rounded-lg">
            <div className="flex items-center gap-1.5 text-cyan-400 font-semibold text-xs mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Operational Directive</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Recommend pre-positioning 2 auxiliary cooling fans at Memorial High School to absorb Downtown overflow
              evacuees before 14:00 peak heat.
            </p>
            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={() => setIsExplainModalOpen(true)}
                className="flex-1 py-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded text-[11px] transition-all"
              >
                Audit Evidence
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
