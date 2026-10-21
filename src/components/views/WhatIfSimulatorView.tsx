import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sliders,
  RotateCcw,
  Play,
  AlertTriangle,
  Flame,
  Droplets,
  Zap,
  TrendingUp,
  TrendingDown,
  Building2,
  CheckCircle,
} from 'lucide-react';

export const WhatIfSimulatorView: React.FC = () => {
  const { sectors, facilities } = useApp();

  const [heatDelta, setHeatDelta] = useState<number>(4); // +4°C heatwave
  const [rainMm, setRainMm] = useState<number>(35); // 35mm/hr flood rain
  const [powerOutage, setPowerOutage] = useState<boolean>(true);
  const [demandMultiplier, setDemandMultiplier] = useState<number>(1.4);
  const [closedFacilities, setClosedFacilities] = useState<string[]>(['FAC-01']);
  const [simulationResults, setSimulationResults] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          heatSeverityDelta: heatDelta,
          rainfallIntensityMm: rainMm,
          closedFacilityIds: closedFacilities,
          powerOutage,
          demandMultiplier,
        }),
      });
      const data = await res.json();
      setSimulationResults(data.results || []);
    } catch (err) {
      console.error('Failed to run simulation:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [heatDelta, rainMm, powerOutage, demandMultiplier, closedFacilities]);

  const resetScenario = () => {
    setHeatDelta(0);
    setRainMm(0);
    setPowerOutage(false);
    setDemandMultiplier(1.0);
    setClosedFacilities([]);
  };

  const toggleFacilityClosure = (id: string) => {
    setClosedFacilities((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto p-4 gap-4 bg-[#080C14] text-slate-100 select-none">
      {/* Top Banner Marking SIMULATED SCENARIO (Mandatory UX requirement) */}
      <div className="p-3 bg-amber-500/10 border border-amber-500/40 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-amber-300 text-xs tracking-wider uppercase">
                Simulated Emergency Scenario Active
              </span>
              <span className="px-1.5 py-0.2 bg-amber-500 text-slate-950 font-mono text-[9px] font-bold rounded">
                SANDBOX ISOLATED
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Simulated model outputs are isolated from live production records and CAD dispatch queues.
            </p>
          </div>
        </div>

        <button
          onClick={resetScenario}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to Baseline</span>
        </button>
      </div>

      {/* Scenario Parameters Controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Heatwave Slider */}
        <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-semibold text-white">
              <Flame className="w-3.5 h-3.5 text-red-400" />
              <span>Heatwave Severity</span>
            </span>
            <span className="font-mono font-bold text-red-400">+{heatDelta}°C</span>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="1"
            value={heatDelta}
            onChange={(e) => setHeatDelta(Number(e.target.value))}
            className="w-full accent-red-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
            <span>Normal (+0°)</span>
            <span>Extreme (+10°)</span>
          </div>
        </div>

        {/* Rainfall Intensity Slider */}
        <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-semibold text-white">
              <Droplets className="w-3.5 h-3.5 text-blue-400" />
              <span>Rainfall Intensity</span>
            </span>
            <span className="font-mono font-bold text-blue-400">{rainMm} mm/hr</span>
          </div>
          <input
            type="range"
            min="0"
            max="80"
            step="5"
            value={rainMm}
            onChange={(e) => setRainMm(Number(e.target.value))}
            className="w-full accent-blue-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
            <span>0 mm/hr</span>
            <span>80 mm/hr (Cloudburst)</span>
          </div>
        </div>

        {/* Demand Surge Multiplier */}
        <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-semibold text-white">Demand Surge</span>
            <span className="font-mono font-bold text-cyan-300">{demandMultiplier}x</span>
          </div>
          <input
            type="range"
            min="1.0"
            max="2.5"
            step="0.1"
            value={demandMultiplier}
            onChange={(e) => setDemandMultiplier(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
            <span>1.0x (Normal)</span>
            <span>2.5x (Critical Surge)</span>
          </div>
        </div>

        {/* Power Grid Failure Toggle */}
        <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="flex items-center gap-1.5 font-semibold text-white">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Grid Feeder Blackout</span>
            </span>
            <button
              onClick={() => setPowerOutage(!powerOutage)}
              className={`w-11 h-6 rounded-full transition-colors relative ${
                powerOutage ? 'bg-red-600' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                  powerOutage ? 'right-1' : 'left-1'
                }`}
              ></div>
            </button>
          </div>
          <p className="text-[10px] text-slate-400">
            {powerOutage ? 'HVAC & municipal pumps offline (+12% risk)' : 'Standard electrical grid online'}
          </p>
        </div>
      </div>

      {/* Facility Closure Selector */}
      <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
        <div className="text-xs font-semibold text-slate-300 mb-2">
          Simulate Facility Forced Outages (Click to close / reopen facility):
        </div>
        <div className="flex flex-wrap gap-2">
          {facilities.slice(0, 5).map((fac) => {
            const isClosed = closedFacilities.includes(fac.id);
            return (
              <button
                key={fac.id}
                onClick={() => toggleFacilityClosure(fac.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  isClosed
                    ? 'bg-red-950/40 border-red-500 text-red-300 line-through'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                <span>{fac.name}</span>
                {isClosed && <span className="ml-1.5 text-[10px] text-red-400 font-bold">(CLOSED)</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Simulation Results: Before vs After Sector Impact Matrix */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-white text-sm">
            Sector Vulnerability Reassessment ({simulationResults.length} Monitored Sectors)
          </h3>
          <span className="font-mono text-xs text-cyan-400">Simulation Delta Active</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {simulationResults.map((item) => {
            const isWorse = item.riskDelta > 0;
            return (
              <div
                key={item.id}
                className="p-3.5 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-white text-xs truncate max-w-[170px]">{item.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      item.simulatedCategory === 'Critical'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : item.simulatedCategory === 'Elevated'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}
                  >
                    {item.simulatedCategory}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 my-2 py-2 border-y border-slate-800/80 text-center font-mono text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Baseline</span>
                    <span className="text-slate-300 font-bold">{item.baselineRiskScore}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Simulated</span>
                    <span className="text-white font-bold">{item.simulatedRiskScore}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Risk Delta</span>
                    <span className={`font-bold ${isWorse ? 'text-red-400' : 'text-emerald-400'}`}>
                      {isWorse ? `+${item.riskDelta}` : item.riskDelta}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-[11px] font-mono text-slate-400 mt-1">
                  <div className="flex justify-between">
                    <span>Simulated Surface Temp:</span>
                    <span className="text-red-400 font-bold">{item.simulatedLST}°C</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Simulated Water Deficit:</span>
                    <span className="text-amber-400 font-bold">
                      {item.projectedShortageLiters.toLocaleString()} L
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Shelter Capacity:</span>
                    <span className="text-cyan-300 font-bold">{item.simulatedShelterCapacity} beds</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
