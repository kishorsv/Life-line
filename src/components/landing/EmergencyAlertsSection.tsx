import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Bell,
  AlertTriangle,
  Volume2,
  Radio,
  Flame,
  Droplets,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';

export const EmergencyAlertsSection: React.FC = () => {
  const { incidents, triggerAlertDrill, setIsTTSModalOpen, setActiveTab, setPage } = useApp();
  const [drillSuccess, setDrillSuccess] = useState<string | null>(null);

  const handleTriggerDrill = (preset: 'heat' | 'flood' | 'water' | 'capacity') => {
    const alert = triggerAlertDrill(preset);
    setDrillSuccess(`Test drill alert generated: ${alert.headline}`);
    setTimeout(() => setDrillSuccess(null), 4000);
  };

  const handleOpenBroadcast = () => {
    setIsTTSModalOpen(true);
  };

  const handleLaunchIncidents = () => {
    setActiveTab('incidents');
    setPage('dashboard');
  };

  return (
    <section id="alerts" className="relative px-4 sm:px-8 py-20 bg-[#050915] border-t border-cyan-500/15">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#ff2a5f]">
                COMMUNITY WARNING SYSTEM
              </span>
              <div className="w-8 h-0.5 bg-[#ff2a5f]" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Emergency Alerts & Multilingual Notifications
            </h2>
            <p className="text-sm text-slate-400 mt-2 max-w-xl">
              Automated high-priority hazard alerts, CAP-compliant push warnings, and instant text-to-speech sirens in English and Kannada.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleOpenBroadcast}
              className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-semibold text-slate-200 hover:text-white flex items-center gap-2 transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Broadcast Siren TTS</span>
            </button>
            <button
              onClick={handleLaunchIncidents}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#ff2a5f] to-rose-600 hover:from-[#ff3d70] hover:to-rose-500 text-xs font-bold text-white shadow-[0_0_20px_rgba(255,42,95,0.35)] flex items-center gap-1.5 transition-all"
            >
              <span>Manage CAD Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {drillSuccess && (
          <div className="mb-6 p-3 rounded-xl bg-cyan-950/80 border border-cyan-400/80 text-xs text-cyan-300 flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{drillSuccess}</span>
          </div>
        )}

        {/* Alerts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Incidents Column */}
          <div className="lg:col-span-2 space-y-3">
            <div className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider mb-2">
              Live Verified CAD Incidents
            </div>

            {incidents.slice(0, 4).map((inc) => (
              <div
                key={inc.id}
                onClick={handleLaunchIncidents}
                className="p-4 rounded-xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-400/50 transition-all flex items-start justify-between gap-4 cursor-pointer group"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      inc.severity === 'CRITICAL'
                        ? 'bg-rose-950/80 border border-rose-500/60 text-[#ff2a5f]'
                        : inc.severity === 'ELEVATED'
                        ? 'bg-amber-950/80 border border-amber-500/60 text-amber-400'
                        : 'bg-blue-950/80 border border-blue-500/60 text-blue-400'
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-cyan-400">{inc.code}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-[11px] font-mono text-slate-400">{inc.category}</span>
                    </div>
                    <h4 className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors">
                      {inc.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">{inc.description}</p>
                    <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500 mt-2">
                      <span>{inc.address}</span>
                      {inc.assignedUnit && (
                        <span className="text-cyan-300">Unit: {inc.assignedUnit}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                      inc.severity === 'CRITICAL'
                        ? 'bg-rose-950 border border-rose-500 text-rose-300'
                        : 'bg-amber-950 border border-amber-500 text-amber-300'
                    }`}
                  >
                    {inc.severity}
                  </span>
                  <div className="text-[10px] font-mono text-slate-500 mt-1">
                    {new Date(inc.reportedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Alert Simulation & Early Warning Testing Box */}
          <div className="p-6 rounded-2xl bg-[#0B1530] border border-cyan-500/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-cyan-300 text-xs font-mono font-bold uppercase mb-2">
                <ShieldAlert className="w-4 h-4 text-cyan-400" />
                <span>Simulate Emergency Drill</span>
              </div>
              <h3 className="font-bold text-lg text-white mb-2">Test Instant Alert Broadcast</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-6">
                Trigger simulated environmental risk breach events to verify automated dispatcher routing, threshold alerts, and citizen SMS push notifications.
              </p>

              <div className="space-y-2.5">
                <button
                  onClick={() => handleTriggerDrill('heat')}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-rose-500/40 hover:border-rose-500 text-xs font-semibold text-rose-300 flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-[#ff2a5f]" />
                    <span>Extreme Heat Wave Drill (38°C)</span>
                  </span>
                  <span className="text-[10px] font-mono">Simulate</span>
                </button>

                <button
                  onClick={() => handleTriggerDrill('flood')}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-blue-500/40 hover:border-blue-500 text-xs font-semibold text-blue-300 flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-blue-400" />
                    <span>River Basin Flash Flood Drill (+2.2m)</span>
                  </span>
                  <span className="text-[10px] font-mono">Simulate</span>
                </button>

                <button
                  onClick={() => handleTriggerDrill('water')}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-emerald-500/40 hover:border-emerald-500 text-xs font-semibold text-emerald-300 flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-emerald-400" />
                    <span>Potable Water Depletion Drill</span>
                  </span>
                  <span className="text-[10px] font-mono">Simulate</span>
                </button>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Auditable Cloud Firestore Event Log</span>
              <span className="text-emerald-400 font-mono">Active</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
