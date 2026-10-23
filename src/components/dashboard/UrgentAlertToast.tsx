import React from 'react';
import { useApp } from '../../context/AppContext';
import { ThresholdBreachAlert } from '../../types';
import {
  AlertTriangle,
  Flame,
  Droplets,
  Warehouse,
  X,
  MapPin,
  Sparkles,
  CheckCircle2,
  Volume2,
  Clock,
  Radio,
} from 'lucide-react';

interface UrgentAlertToastProps {
  alert: ThresholdBreachAlert | null;
  onDismiss: () => void;
}

export const UrgentAlertToast: React.FC<UrgentAlertToastProps> = ({ alert, onDismiss }) => {
  const {
    setSelectedSector,
    sectors,
    setActiveTab,
    setIsExplainModalOpen,
  } = useApp();

  if (!alert) return null;

  const isCritical = alert.severity === 'CRITICAL';

  const handleInspectMap = () => {
    const targetSector = sectors.find((s) => s.id === alert.sectorId);
    if (targetSector) {
      setSelectedSector(targetSector);
    }
    setActiveTab('live-map');
    onDismiss();
  };

  const handleAIExplain = () => {
    const targetSector = sectors.find((s) => s.id === alert.sectorId);
    if (targetSector) {
      setSelectedSector(targetSector);
    }
    setIsExplainModalOpen(true);
    onDismiss();
  };

  return (
    <div className="fixed top-20 right-4 z-50 max-w-md w-full animate-in slide-in-from-top-4 duration-300 select-none">
      <div
        className={`p-4 rounded-xl shadow-2xl border backdrop-blur-xl ${
          isCritical
            ? 'bg-[#150A0E]/95 border-red-500/80 text-white shadow-red-950/50'
            : 'bg-[#161108]/95 border-amber-500/80 text-white shadow-amber-950/50'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-white/10 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isCritical ? 'bg-red-400' : 'bg-amber-400'
                }`}
              ></span>
              <span
                className={`relative inline-flex rounded-full h-3 w-3 ${
                  isCritical ? 'bg-red-500' : 'bg-amber-500'
                }`}
              ></span>
            </span>

            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase border ${
                isCritical
                  ? 'bg-red-600/30 text-red-300 border-red-500/40'
                  : 'bg-amber-600/30 text-amber-300 border-amber-500/40'
              }`}
            >
              {alert.severity} THRESHOLD BREACH
            </span>

            <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500" />
              <span>{alert.timestamp}</span>
            </span>
          </div>

          <button
            onClick={onDismiss}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Dismiss Alert"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Headline & Body */}
        <div className="space-y-1.5 mb-3">
          <h4 className="font-bold text-sm text-white leading-tight">
            {alert.headline}
          </h4>

          <div className="flex items-center gap-3 text-xs font-mono py-1">
            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-[11px]">Observed:</span>
              <span className={`font-bold ${isCritical ? 'text-red-400' : 'text-amber-400'}`}>
                {alert.currentValue}
              </span>
            </div>
            <span className="text-slate-600">/</span>
            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-[11px]">Threshold:</span>
              <span className="text-slate-300 font-bold">{alert.thresholdValue}</span>
            </div>
            <span className="text-slate-600">·</span>
            <span className="text-cyan-400 text-[11px] truncate max-w-[130px]">{alert.sectorName}</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            {alert.narrative}
          </p>

          <div className="p-2 bg-black/40 rounded-lg border border-white/5 text-[11px] text-slate-300 space-y-0.5">
            <span className="text-[10px] font-mono text-cyan-400 uppercase font-semibold block">
              Immediate Tactical Directive:
            </span>
            <p className="text-slate-200">{alert.recommendedAction}</p>
          </div>
        </div>

        {/* Source Sensor Tag */}
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-3 pt-1 border-t border-white/5">
          <span className="flex items-center gap-1">
            <Radio className="w-3 h-3 text-emerald-400" />
            <span className="truncate max-w-[260px]">Sensor: {alert.sourceSensor}</span>
          </span>
          <span className="text-cyan-400 font-semibold">CAD Synced</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={handleInspectMap}
            className="flex-1 py-1.5 px-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg shadow-md transition-all flex items-center justify-center gap-1.5"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Inspect Map</span>
          </button>

          <button
            onClick={handleAIExplain}
            className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/40 font-semibold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Audit</span>
          </button>

          <button
            onClick={onDismiss}
            className="py-1.5 px-3 bg-white/10 hover:bg-white/20 text-slate-200 font-semibold text-xs rounded-lg transition-all"
          >
            Acknowledge
          </button>
        </div>
      </div>
    </div>
  );
};
