import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldAlert,
  Thermometer,
  Droplets,
  Users,
  Compass,
  AlertTriangle,
  Sparkles,
  Volume2,
  Truck,
  ExternalLink,
  Building2,
  Clock,
  ArrowRight,
  Radio,
  X,
} from 'lucide-react';
import { PredictiveRiskTrendChart } from './PredictiveRiskTrendChart';

export const IntelligencePanel: React.FC = () => {
  const {
    selectedSector,
    selectedFacility,
    selectedIncident,
    setSelectedIncident,
    facilities,
    setIsExplainModalOpen,
    setIsTTSModalOpen,
    setActiveTab,
    isRightPanelOpen,
    setIsRightPanelOpen,
    t,
  } = useApp();

  // Backdrop on mobile when panel is explicitly opened
  const mobileBackdrop = isRightPanelOpen ? (
    <div
      onClick={() => setIsRightPanelOpen(false)}
      className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs xl:hidden animate-fade-in"
      aria-hidden="true"
    />
  ) : null;

  const panelContainerClass = isRightPanelOpen
    ? 'fixed inset-y-0 right-0 z-50 w-80 sm:w-96 h-full shadow-2xl flex xl:static xl:z-auto xl:h-[calc(100vh-4rem)] bg-[#090D16] border-l border-slate-800 flex-col overflow-y-auto p-4 select-none shrink-0'
    : 'hidden xl:flex w-80 2xl:w-96 bg-[#090D16] border-l border-slate-800 flex-col h-[calc(100vh-4rem)] overflow-y-auto p-4 select-none shrink-0';

  if (!selectedSector && !selectedFacility && !selectedIncident) {
    return (
      <>
        {mobileBackdrop}
        <aside className={`${panelContainerClass} items-center justify-center text-center text-slate-500`}>
          <div className="w-full flex justify-end xl:hidden mb-2">
            <button
              onClick={() => setIsRightPanelOpen(false)}
              className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <Compass className="w-8 h-8 text-slate-600 mb-2 animate-spin-slow" />
          <div className="font-semibold text-slate-400 text-xs">No Target Selected</div>
          <p className="text-[11px] text-slate-500 mt-1 max-w-[200px]">
            Click any map sector, emergency shelter, or CAD incident marker to inspect real-time intelligence.
          </p>
        </aside>
      </>
    );
  }

  // If incident is selected, prioritize incident inspection
  if (selectedIncident) {
    return (
      <>
        {mobileBackdrop}
        <aside className={panelContainerClass}>
          {/* Incident Header */}
          <div className="pb-3 border-b border-slate-800 mb-4">
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-xs font-bold text-red-400">{selectedIncident.code}</span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    selectedIncident.severity === 'CRITICAL'
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {selectedIncident.severity}
                </span>
                <button
                  onClick={() => setIsRightPanelOpen(false)}
                  className="xl:hidden p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
                  title="Close Intelligence Panel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          <h3 className="font-bold text-white text-sm leading-snug">{selectedIncident.title}</h3>
          <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-400">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Reported {selectedIncident.reportedAt}</span>
            <span>·</span>
            <span className="text-cyan-400 font-semibold">{selectedIncident.status}</span>
          </div>
        </div>

        {/* Incident Description */}
        <div className="space-y-3 text-xs mb-4">
          <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              CAD Intake Details
            </div>
            <p className="text-slate-300 leading-relaxed">{selectedIncident.description}</p>
          </div>

          <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg space-y-1.5 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Location:</span>
              <span className="text-white text-right max-w-[160px] truncate">{selectedIncident.address}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Caller / Origin:</span>
              <span className="text-cyan-300">{selectedIncident.callerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Assigned Fleet:</span>
              <span className="text-amber-300 font-bold">{selectedIncident.assignedUnit || 'Pending Unit'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Estimated Travel ETA:</span>
              <span className="text-white font-bold">{selectedIncident.etaMinutes ?? 4} min</span>
            </div>
          </div>
        </div>

        {/* Audit Timeline */}
        <div className="mb-4">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Audit Event Timeline
          </div>
          <div className="space-y-2 border-l border-slate-800 pl-3">
            {selectedIncident.timeline.map((item, idx) => (
              <div key={idx} className="relative text-[11px]">
                <span className="absolute -left-[17px] top-1 w-2 h-2 rounded-full bg-cyan-400"></span>
                <div className="text-slate-400 font-mono text-[10px]">{item.time}</div>
                <div className="text-white font-medium">{item.action}</div>
                <div className="text-[10px] text-slate-500 font-mono">Actor: {item.actor}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Controls */}
        <div className="mt-auto pt-3 border-t border-slate-800 space-y-2">
          <button
            onClick={() => setIsExplainModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-2 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 rounded-lg text-xs font-semibold shadow-sm transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Explainable Triage Analysis</span>
          </button>
          <button
            onClick={() => setActiveTab('incidents')}
            className="w-full flex items-center justify-center gap-1.5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-semibold shadow-lg transition-all"
          >
            <span>Open Full CAD Queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>
      </>
    );
  }

  // Facility Selected
  if (selectedFacility) {
    const isFull = selectedFacility.status === 'At Capacity';
    const percent = Math.round((selectedFacility.currentOccupancy / selectedFacility.totalCapacity) * 100);

    return (
      <>
        {mobileBackdrop}
        <aside className={panelContainerClass}>
          <div className="pb-3 border-b border-slate-800 mb-4">
            <div className="flex items-center justify-between mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                {selectedFacility.type}
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    isFull
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}
                >
                  {selectedFacility.status}
                </span>
                <button
                  onClick={() => setIsRightPanelOpen(false)}
                  className="xl:hidden p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
                  title="Close Intelligence Panel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h3 className="font-bold text-white text-sm leading-snug">{selectedFacility.name}</h3>
            <p className="text-[11px] text-slate-400 mt-1">{selectedFacility.address}</p>
          </div>

          {/* Capacity Gauges */}
          <div className="space-y-3 mb-4">
            <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-400">Occupancy Utilization:</span>
                <span className="font-bold text-white font-mono">{percent}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    percent >= 90 ? 'bg-red-500' : percent >= 75 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, percent)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-2">
                <span>Current: {selectedFacility.currentOccupancy}</span>
                <span>Total Beds: {selectedFacility.totalCapacity}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Potable Water</span>
                <div className="text-base font-bold text-cyan-300 font-mono mt-0.5">
                  {selectedFacility.waterSupplyLiters.toLocaleString()} L
                </div>
              </div>
              <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Medical Staff</span>
                <div className="text-base font-bold text-emerald-400 font-mono mt-0.5">
                  {selectedFacility.medicalStaffCount} Medics
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg text-xs space-y-1 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Emergency Generator:</span>
                <span className={selectedFacility.generatorOnline ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                  {selectedFacility.generatorOnline ? 'ONLINE (100%)' : 'OFFLINE / TRIP'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Dispatch Contact:</span>
                <span className="text-white">{selectedFacility.contact}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Telemetry Sync:</span>
                <span className="text-slate-400">{selectedFacility.lastUpdated}</span>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-3 border-t border-slate-800 space-y-2">
            <button
              onClick={() => setActiveTab('resources')}
              className="w-full flex items-center justify-center gap-1.5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg text-xs font-semibold shadow-lg transition-all"
            >
              <span>Update Capacity / Manage Inventory</span>
            </button>
          </div>
        </aside>
      </>
    );
  }

  // Sector Selected (Default Core Intelligence)
  const sector = selectedSector!;
  const waterDeficit = Math.max(0, sector.requiredWaterLiters - sector.availableWaterLiters);
  const nearbyFacs = facilities.filter((f) => f.sectorId === sector.id);

  return (
    <>
      {mobileBackdrop}
      <aside className={panelContainerClass}>
        {/* Sector Header */}
        <div className="pb-3 border-b border-slate-800 mb-4">
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono text-[11px] text-cyan-400 font-semibold">{sector.id}</span>
            <div className="flex items-center gap-1.5">
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  sector.category === 'Critical'
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : sector.category === 'Elevated'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {sector.category.toUpperCase()} RISK
              </span>
              <button
                onClick={() => setIsRightPanelOpen(false)}
                className="xl:hidden p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
                title="Close Intelligence Panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <h3 className="font-bold text-white text-base leading-snug">{sector.name}</h3>
        <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>Sensor Sync: Real Time</span>
          <span>·</span>
          <span>Active Calls: {sector.activeIncidentsCount}</span>
        </div>
      </div>

      {/* Primary Vulnerability Score Meter */}
      <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-xl mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-300">Composite Vulnerability Score</span>
          <span className="font-mono text-xs font-bold text-cyan-300">{sector.riskScore} / 100</span>
        </div>
        <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              sector.riskScore >= 80 ? 'bg-red-500' : sector.riskScore >= 60 ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${sector.riskScore}%` }}
          ></div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3 pt-2 border-t border-slate-800/80 text-xs font-mono">
          <div>
            <span className="text-[10px] text-slate-400">Heat Exposure:</span>
            <div className="font-bold text-red-400">{sector.heatRisk}%</div>
          </div>
          <div>
            <span className="text-[10px] text-slate-400">Flood Inundation:</span>
            <div className="font-bold text-blue-400">{sector.floodRisk}%</div>
          </div>
        </div>
      </div>

      {/* 24-Hour Projected Risk Evolution Line Graph (Recharts) */}
      <PredictiveRiskTrendChart sector={sector} />

      {/* Environmental Signals (Inspired by Calgary UHI reference: LST, NDVI, NDBI, BBC) */}
      <div className="mb-4">
        <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Environmental Drivers
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>Land Surface (LST)</span>
              <Thermometer className="w-3 h-3 text-red-400" />
            </div>
            <div className="text-base font-bold text-white font-mono mt-1">{sector.lst}°C</div>
            <div className="text-[10px] text-red-400 font-mono">+3.2°C UHI Delta</div>
          </div>

          <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>Canopy Index (NDVI)</span>
              <Droplets className="w-3 h-3 text-emerald-400" />
            </div>
            <div className="text-base font-bold text-white font-mono mt-1">{sector.ndvi}</div>
            <div className="text-[10px] text-amber-400 font-mono">Low Shade Cover</div>
          </div>

          <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
            <div className="text-[10px] text-slate-400 font-mono">Built-up (NDBI)</div>
            <div className="text-base font-bold text-white font-mono mt-1">{sector.ndbi}</div>
            <div className="text-[10px] text-slate-400 font-mono">High Impermeable</div>
          </div>

          <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
            <div className="text-[10px] text-slate-400 font-mono">BBC Coverage</div>
            <div className="text-base font-bold text-white font-mono mt-1">{sector.bbcCoverage}%</div>
            <div className="text-[10px] text-red-400 font-mono">Thermal Trapping</div>
          </div>
        </div>
      </div>

      {/* Population & Resource Deficit */}
      <div className="space-y-3 mb-4 text-xs">
        <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg space-y-1.5 font-mono text-[11px]">
          <div className="flex justify-between">
            <span className="text-slate-400">Total Residents:</span>
            <span className="text-white font-bold">{sector.population.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Vulnerable Senior/Pediatric:</span>
            <span className="text-amber-400 font-bold">{sector.vulnerablePopulation.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Potable Water Deficit:</span>
            <span className="text-red-400 font-bold">{waterDeficit.toLocaleString()} Liters</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Road Evac Access:</span>
            <span
              className={`font-bold ${
                sector.roadAccessibilityStatus === 'Fully Open'
                  ? 'text-emerald-400'
                  : sector.roadAccessibilityStatus === 'Partially Blocked'
                  ? 'text-amber-400'
                  : 'text-red-400'
              }`}
            >
              {sector.roadAccessibilityStatus}
            </span>
          </div>
        </div>
      </div>

      {/* Nearby Active Shelters & Cooling Points */}
      <div className="mb-4">
        <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Sector Facility Network ({nearbyFacs.length})
        </div>
        <div className="space-y-2">
          {nearbyFacs.map((fac) => (
            <div
              key={fac.id}
              className="p-2 bg-slate-900/60 border border-slate-800 rounded-lg flex items-center justify-between text-xs"
            >
              <div>
                <div className="font-semibold text-white truncate max-w-[170px]">{fac.name}</div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {fac.type} · {fac.currentOccupancy}/{fac.totalCapacity}
                </div>
              </div>
              <span
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                  fac.status === 'At Capacity' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
                }`}
              >
                {fac.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-auto pt-3 border-t border-slate-800 space-y-2">
        <button
          onClick={() => setIsExplainModalOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-2 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/40 rounded-lg text-xs font-semibold shadow-sm transition-all"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Explain Sector Vulnerability (AI)</span>
        </button>

        <button
          onClick={() => setIsTTSModalOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-semibold shadow-lg transition-all"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Broadcast Public Audio Alert</span>
        </button>
      </div>
    </aside>
    </>
  );
};
