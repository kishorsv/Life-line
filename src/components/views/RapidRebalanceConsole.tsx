import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowRight,
  Sliders,
  RotateCcw,
  CheckCircle2,
  Truck,
  Droplets,
  Users,
  Zap,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  TrendingUp,
  Send,
  X,
  Plus,
  Clock,
  Compass,
} from 'lucide-react';
import { calculateDistanceKm, calculateTravelEtaMinutes } from '../../utils/autoDispatchEngine';

export interface RebalanceTransfer {
  id: string;
  sourceSectorId: string;
  sourceSectorName: string;
  targetSectorId: string;
  targetSectorName: string;
  resourceType: 'water' | 'shelter' | 'fleet';
  amount: number;
  unitLabel: string;
  distanceKm: number;
  transitTimeMinutes: number;
  rationale: string;
}

interface RapidRebalanceConsoleProps {
  transfers: RebalanceTransfer[];
  isRebalanceActive: boolean;
  onToggleRebalanceActive: (active: boolean) => void;
  onAddTransfer: (transfer: RebalanceTransfer) => void;
  onRemoveTransfer: (id: string) => void;
  onClearTransfers: () => void;
  onApplyPreset: (presetKey: 'downtown_heat' | 'riverbed_flood' | 'industrial_power' | 'simplex_optimal') => void;
  onCommitRebalance: () => Promise<void>;
  committing: boolean;
  activeMetric: 'composite' | 'water' | 'shelter' | 'fleet';
  activeSectorId: string;
}

export const RapidRebalanceConsole: React.FC<RapidRebalanceConsoleProps> = ({
  transfers,
  isRebalanceActive,
  onToggleRebalanceActive,
  onAddTransfer,
  onRemoveTransfer,
  onClearTransfers,
  onApplyPreset,
  onCommitRebalance,
  committing,
  activeMetric,
  activeSectorId,
}) => {
  const { sectors, facilities } = useApp();

  // Custom Transfer Builder State
  const [resourceType, setResourceType] = useState<'water' | 'shelter' | 'fleet'>('water');
  const [sourceSectorId, setSourceSectorId] = useState<string>('SEC-SOUTHRES');
  const [targetSectorId, setTargetSectorId] = useState<string>('SEC-DOWNTOWN');
  const [transferAmount, setTransferAmount] = useState<number>(15);

  const sourceSector = sectors.find((s) => s.id === sourceSectorId) || sectors[3];
  const targetSector = sectors.find((s) => s.id === targetSectorId) || sectors[0];

  // Geodesic distance and transit ETA between source and target
  const transitMetrics = useMemo(() => {
    if (!sourceSector || !targetSector) return { distanceKm: 4.2, etaMinutes: 9 };
    const dist = calculateDistanceKm(sourceSector.lat, sourceSector.lng, targetSector.lat, targetSector.lng);
    const eta = calculateTravelEtaMinutes(dist, targetSector.roadAccessibilityStatus);
    return { distanceKm: dist, etaMinutes: eta };
  }, [sourceSector, targetSector]);

  // Handle adding custom transfer
  const handleAddCustomTransfer = () => {
    const unitLabel =
      resourceType === 'water'
        ? 'kL (1,000L)'
        : resourceType === 'shelter'
        ? 'Emergency Beds'
        : 'Fleet Units';

    const rationale =
      resourceType === 'water'
        ? `Reallocating ${transferAmount}kL potable reserve from ${sourceSector.name.split('/')[0]} to mitigate peak hydration deficit in ${targetSector.name.split('/')[0]}.`
        : resourceType === 'shelter'
        ? `Diverting ${transferAmount} temporary cooling beds from ${sourceSector.name.split('/')[0]} to ${targetSector.name.split('/')[0]}.`
        : `Staging ${transferAmount} mobile units from ${sourceSector.name.split('/')[0]} to ${targetSector.name.split('/')[0]} via arterial route.`;

    const newTransfer: RebalanceTransfer = {
      id: `TRF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sourceSectorId: sourceSector.id,
      sourceSectorName: sourceSector.name,
      targetSectorId: targetSector.id,
      targetSectorName: targetSector.name,
      resourceType,
      amount: transferAmount,
      unitLabel,
      distanceKm: transitMetrics.distanceKm,
      transitTimeMinutes: transitMetrics.etaMinutes,
      rationale,
    };

    onAddTransfer(newTransfer);
    if (!isRebalanceActive) {
      onToggleRebalanceActive(true);
    }
  };

  // Total transferred per resource type in current active queue
  const totalWaterTransferredKl = transfers
    .filter((t) => t.resourceType === 'water')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalShelterTransferredBeds = transfers
    .filter((t) => t.resourceType === 'shelter')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalFleetTransferredUnits = transfers
    .filter((t) => t.resourceType === 'fleet')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="bg-[#0b101c] border border-cyan-500/30 rounded-xl p-4 flex flex-col gap-4 text-slate-100 shadow-xl">
      {/* Top Header & Simulation Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <h4 className="text-sm font-bold text-white tracking-tight">
              Rapid Cross-District Resource Rebalancer
            </h4>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
              Interactive 24h Impact Simulation
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Simulate moving water tankers, cooling beds, and mobile units between surplus and deficit zones to visualize 24-hour demand curve mitigation.
          </p>
        </div>

        {/* Master Simulation Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleRebalanceActive(!isRebalanceActive)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-md ${
              isRebalanceActive
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{isRebalanceActive ? 'Simulation Overlay Active' : 'Enable Rebalance Overlay'}</span>
          </button>
        </div>
      </div>

      {/* Quick Tactical Preset Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[11px] font-mono text-slate-400 uppercase mr-1">Tactical Presets:</span>
          <button
            onClick={() => onApplyPreset('downtown_heat')}
            className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 rounded text-xs text-cyan-300 font-semibold transition-all whitespace-nowrap"
          >
            🔥 Downtown Heat Defense (+20kL)
          </button>
          <button
            onClick={() => onApplyPreset('riverbed_flood')}
            className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 rounded text-xs text-blue-300 font-semibold transition-all whitespace-nowrap"
          >
            🌊 Riverbed Dewatering (+3 Pumps)
          </button>
          <button
            onClick={() => onApplyPreset('industrial_power')}
            className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 rounded text-xs text-amber-300 font-semibold transition-all whitespace-nowrap"
          >
            ⚡ East Substation Backup (+2 Gens)
          </button>
          <button
            onClick={() => onApplyPreset('simplex_optimal')}
            className="px-2.5 py-1 bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-500/40 rounded text-xs text-cyan-200 font-bold transition-all whitespace-nowrap flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>Optimal Simplex Rebalance</span>
          </button>
        </div>

        {transfers.length > 0 && (
          <button
            onClick={onClearTransfers}
            className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-white px-2 py-1 rounded hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Baseline</span>
          </button>
        )}
      </div>

      {/* Interactive Transfer Builder Strip */}
      <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
        {/* 1. Resource Type */}
        <div>
          <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
            Resource Class:
          </label>
          <div className="grid grid-cols-3 gap-1">
            <button
              onClick={() => {
                setResourceType('water');
                setTransferAmount(15);
              }}
              className={`py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                resourceType === 'water'
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <Droplets className="w-3 h-3" />
              <span>Water</span>
            </button>
            <button
              onClick={() => {
                setResourceType('shelter');
                setTransferAmount(150);
              }}
              className={`py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                resourceType === 'shelter'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <Users className="w-3 h-3" />
              <span>Beds</span>
            </button>
            <button
              onClick={() => {
                setResourceType('fleet');
                setTransferAmount(3);
              }}
              className={`py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                resourceType === 'fleet'
                  ? 'bg-amber-600 text-white shadow'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <Truck className="w-3 h-3" />
              <span>Fleet</span>
            </button>
          </div>
        </div>

        {/* 2. Source District (Surplus Origin) */}
        <div>
          <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
            Source Origin (Surplus District):
          </label>
          <select
            value={sourceSectorId}
            onChange={(e) => setSourceSectorId(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
          >
            {sectors.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name.split('/')[0]} ({Math.round(s.availableWaterLiters / 1000)}kL avail)
              </option>
            ))}
          </select>
        </div>

        {/* 3. Target District (Deficit Destination) */}
        <div>
          <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
            Target Destination (Deficit Zone):
          </label>
          <select
            value={targetSectorId}
            onChange={(e) => setTargetSectorId(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
          >
            {sectors
              .filter((s) => s.id !== sourceSectorId)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name.split('/')[0]} (Deficit: {Math.max(0, s.requiredWaterLiters - s.availableWaterLiters).toLocaleString()}L)
                </option>
              ))}
          </select>
        </div>

        {/* 4. Quantity Stepper & Add Button */}
        <div>
          <div className="flex justify-between items-center text-[10px] font-mono uppercase text-slate-400 mb-1">
            <span>Transfer Amount:</span>
            <span className="text-cyan-300 font-bold">
              {transferAmount}{' '}
              {resourceType === 'water' ? 'kL' : resourceType === 'shelter' ? 'Beds' : 'Units'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="range"
              min={resourceType === 'water' ? 5 : resourceType === 'shelter' ? 25 : 1}
              max={resourceType === 'water' ? 40 : resourceType === 'shelter' ? 500 : 8}
              step={resourceType === 'water' ? 5 : resourceType === 'shelter' ? 25 : 1}
              value={transferAmount}
              onChange={(e) => setTransferAmount(Number(e.target.value))}
              className="flex-1 accent-cyan-400 h-1.5 bg-slate-800 rounded cursor-pointer"
            />

            <button
              onClick={handleAddCustomTransfer}
              className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs font-bold transition-all flex items-center gap-1 shadow"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Stage</span>
            </button>
          </div>
        </div>
      </div>

      {/* Transit & Feasibility Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-slate-900/60 rounded-lg text-[11px] font-mono text-slate-400 border border-slate-800">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Compass className="w-3 h-3 text-cyan-400" />
            <span>Transit Distance: <strong className="text-white">{transitMetrics.distanceKm} km</strong></span>
          </span>
          <span>·</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-cyan-400" />
            <span>Est. Convoy Travel: <strong className="text-emerald-400">~{transitMetrics.etaMinutes} mins</strong></span>
          </span>
          <span>·</span>
          <span>Corridor: <strong className="text-slate-300">{targetSector.roadAccessibilityStatus}</strong></span>
        </div>

        <div className="text-cyan-300">
          Staged in queue: <strong className="text-white">{transfers.length} transfers</strong>
        </div>
      </div>

      {/* Active Transfer Queue Manifest */}
      {transfers.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="text-[11px] font-mono uppercase text-slate-400 flex items-center justify-between">
            <span>Staged Rebalance Manifest (Simulated Impact Active):</span>
            <span className="text-emerald-400">
              +{totalWaterTransferredKl}kL Water · +{totalShelterTransferredBeds} Beds · +{totalFleetTransferredUnits} Units
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {transfers.map((trf) => (
              <div
                key={trf.id}
                className="p-2.5 bg-slate-900/90 border border-cyan-500/20 rounded-lg flex flex-col justify-between text-xs"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[11px] mb-1">
                    <span className="font-bold text-cyan-300 flex items-center gap-1">
                      {trf.resourceType === 'water' && <Droplets className="w-3 h-3 text-blue-400" />}
                      {trf.resourceType === 'shelter' && <Users className="w-3 h-3 text-emerald-400" />}
                      {trf.resourceType === 'fleet' && <Truck className="w-3 h-3 text-amber-400" />}
                      <span>+{trf.amount} {trf.unitLabel}</span>
                    </span>

                    <button
                      onClick={() => onRemoveTransfer(trf.id)}
                      className="text-slate-500 hover:text-rose-400 p-0.5 rounded transition-colors"
                      title="Remove this transfer from simulation"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-[11px] text-slate-300 flex items-center gap-1.5 flex-wrap">
                    <span className="text-slate-400">{trf.sourceSectorName.split('/')[0]}</span>
                    <ArrowRight className="w-3 h-3 text-cyan-400 shrink-0" />
                    <span className="font-bold text-white">{trf.targetSectorName.split('/')[0]}</span>
                  </div>

                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{trf.rationale}</p>
                </div>

                <div className="mt-2 pt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>{trf.distanceKm} km transit</span>
                  <span className="text-emerald-400">~{trf.transitTimeMinutes} min ETA</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Impact KPI Summary & Commit Button */}
      <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-2">
              <span>Simulated Projection Impact:</span>
              <span className="text-emerald-400 font-mono">
                {isRebalanceActive ? 'Deficit Window Shortened by ~4.5 Hours' : 'Simulation Inactive'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              The 24-hour demand chart above displays the new rebalanced capacity curve in real time.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onCommitRebalance}
            disabled={committing || transfers.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 disabled:opacity-40 text-slate-950 font-bold text-xs rounded-lg shadow-lg shadow-emerald-500/20 transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{committing ? 'Issuing Work Orders...' : 'Commit Rebalance & Issue Work Orders'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
