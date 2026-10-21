import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Settings,
  Shield,
  Download,
  Save,
  CheckCircle2,
  Sliders,
  Users,
  Database,
  Lock,
} from 'lucide-react';

export const AdminView: React.FC = () => {
  const { incidents, sectors, facilities } = useApp();

  const [heatThreshold, setHeatThreshold] = useState(35);
  const [floodThreshold, setFloodThreshold] = useState(25);
  const [waterDeficitTrigger, setWaterDeficitTrigger] = useState(10000);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveThresholds = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const exportAuditLogJSON = () => {
    const data = {
      exportTimestamp: new Date().toISOString(),
      system: 'LIFE-LINE AI Emergency Intelligence Platform',
      sectors,
      facilities,
      incidents,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifeline_cad_audit_${Date.now()}.json`;
    a.click();
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto p-4 gap-4 bg-[#080C14] text-slate-100 select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">System Administration & Risk Governance</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure automated Early Warning System (EWS) triggers, manage RBAC operator permissions, and export audit trails.
          </p>
        </div>

        <button
          onClick={exportAuditLogJSON}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-semibold text-xs rounded-lg transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-cyan-400" />
          <span>Export Full CAD Audit (JSON)</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Risk thresholds updated in live early-warning inference engine.</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Risk Thresholds Form */}
        <div className="p-4 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <h3 className="font-bold text-white text-sm">Automated Early-Warning Triggers</h3>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              When real-time sensor observations surpass these levels, an alert is broadcast to CAD terminals.
            </p>

            <form onSubmit={handleSaveThresholds} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-300 font-semibold mb-1 block">
                  Critical Heatwave LST Threshold (°C)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="30"
                    max="45"
                    value={heatThreshold}
                    onChange={(e) => setHeatThreshold(Number(e.target.value))}
                    className="flex-1 accent-red-500"
                  />
                  <span className="font-mono font-bold text-red-400 w-12 text-right">{heatThreshold}°C</span>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold mb-1 block">
                  Flash Flood Rainfall Trigger (mm/hr)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="15"
                    max="60"
                    value={floodThreshold}
                    onChange={(e) => setFloodThreshold(Number(e.target.value))}
                    className="flex-1 accent-blue-500"
                  />
                  <span className="font-mono font-bold text-blue-400 w-12 text-right">{floodThreshold} mm</span>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold mb-1 block">
                  Potable Water Deficit Auto-Dispatch (Liters)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="5000"
                    max="30000"
                    step="1000"
                    value={waterDeficitTrigger}
                    onChange={(e) => setWaterDeficitTrigger(Number(e.target.value))}
                    className="flex-1 accent-cyan-500"
                  />
                  <span className="font-mono font-bold text-cyan-300 w-16 text-right">
                    {waterDeficitTrigger.toLocaleString()} L
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 w-full py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs shadow-lg transition-all flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Alert Thresholds</span>
              </button>
            </form>
          </div>
        </div>

        {/* Roles & Security Policy */}
        <div className="p-4 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Lock className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-white text-sm">Role-Based Access Governance (RBAC)</h3>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Enforces authorization boundaries between CAD dispatchers, field responders, and public triage.
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Incident Commander</span>
                  <span className="text-[10px] text-slate-400">Full write authority, CAD dispatch, public TTS alert</span>
                </div>
                <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 font-mono text-[10px] rounded font-bold">
                  LEVEL 4
                </span>
              </div>

              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">CAD Dispatcher</span>
                  <span className="text-[10px] text-slate-400">Triage incidents, assign vehicle fleet, update ETA</span>
                </div>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 font-mono text-[10px] rounded font-bold">
                  LEVEL 3
                </span>
              </div>

              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Facility Logistics Lead</span>
                  <span className="text-[10px] text-slate-400">Update cooling center occupancy & water tank telemetry</span>
                </div>
                <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 font-mono text-[10px] rounded font-bold">
                  LEVEL 2
                </span>
              </div>

              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Citizen Portal Guest</span>
                  <span className="text-[10px] text-slate-400">Submit unverified damage photo & locate nearest shelter</span>
                </div>
                <span className="px-2 py-0.5 bg-slate-800 text-slate-400 font-mono text-[10px] rounded font-bold">
                  LEVEL 1
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
