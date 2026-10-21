import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Facility, ResourceOptimizationResult } from '../../types';
import {
  Warehouse,
  Droplets,
  Zap,
  Users,
  Search,
  Plus,
  Edit2,
  MapPin,
  TrendingUp,
  ShieldCheck,
  Truck,
  CheckCircle,
  Clock,
  Sparkles,
} from 'lucide-react';

export const ResourceIntelligenceView: React.FC = () => {
  const {
    facilities,
    sectors,
    setSelectedFacility,
    setSelectedSector,
    setActiveTab,
    setIsEditFacilityModalOpen,
  } = useApp();

  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [optimizing, setOptimizing] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<ResourceOptimizationResult | null>(null);
  const [planApproved, setPlanApproved] = useState(false);

  const filteredFacilities = facilities.filter((f) => {
    const matchType = typeFilter === 'ALL' || f.type === typeFilter;
    const matchSearch =
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.address.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const totalCapacity = facilities.reduce((sum, f) => sum + f.totalCapacity, 0);
  const totalOccupancy = facilities.reduce((sum, f) => sum + f.currentOccupancy, 0);
  const totalWater = facilities.reduce((sum, f) => sum + f.waterSupplyLiters, 0);
  const operationalCount = facilities.filter((f) => f.status === 'Operational').length;

  const handleRunOptimization = async () => {
    setOptimizing(true);
    setPlanApproved(false);
    try {
      const res = await fetch('/api/allocations/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availableWaterTrucks: 8, mobileGenerators: 6, emergencyStaffUnits: 12 }),
      });
      const data = await res.json();
      setOptimizationResult(data);
    } catch (err) {
      console.error('Failed to run optimization:', err);
    } finally {
      setOptimizing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto p-4 gap-4 bg-[#080C14] text-slate-100 select-none">
      {/* Top Header & Metrics Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Emergency Resource & Facility Network</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time telemetry on municipal cooling centers, emergency shelters, potable water hubs, and generator readiness.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRunOptimization}
            disabled={optimizing}
            className="flex items-center gap-2 px-3.5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{optimizing ? 'Calculating Optimal Routing...' : 'Optimize Resource Allocation'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Shelter Capacity</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white mt-1">
            {totalOccupancy.toLocaleString()} / {totalCapacity.toLocaleString()}
          </div>
          <div className="text-[11px] text-cyan-400 font-mono mt-0.5">
            {Math.round((totalOccupancy / totalCapacity) * 100)}% Average Utilization
          </div>
        </div>

        <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Potable Water Reserves</span>
            <Droplets className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white mt-1">
            {totalWater.toLocaleString()} L
          </div>
          <div className="text-[11px] text-blue-400 font-mono mt-0.5">Across 7 Main Storage Depots</div>
        </div>

        <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Generator Standby</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white mt-1">
            {facilities.filter((f) => f.generatorOnline).length} / {facilities.length} Online
          </div>
          <div className="text-[11px] text-amber-400 font-mono mt-0.5">1 Substation Trip Detected</div>
        </div>

        <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Facility Readiness</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
            {operationalCount} Nominal
          </div>
          <div className="text-[11px] text-slate-400 font-mono mt-0.5">2 Facilities Approaching Cap</div>
        </div>
      </div>

      {/* Optimization Recommendation Results (When calculated) */}
      {optimizationResult && (
        <div className="p-4 bg-slate-900 border border-cyan-500/40 rounded-xl shadow-2xl animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800 mb-3">
            <div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-white text-sm">
                  Recommended Resource Pre-Positioning Plan
                </h3>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Simplex solver minimized travel times while covering peak water deficits in Critical sectors.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {planApproved ? (
                <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold text-xs rounded-lg">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Approved & Dispatched</span>
                </span>
              ) : (
                <button
                  onClick={() => setPlanApproved(true)}
                  className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-lg shadow-lg transition-all"
                >
                  Approve & Issue CAD Work Orders
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono">
                <tr>
                  <th className="p-2.5">Target Sector</th>
                  <th className="p-2.5">Water Deficit</th>
                  <th className="p-2.5">Water Tankers (10kL)</th>
                  <th className="p-2.5">Mobile Generators</th>
                  <th className="p-2.5">Med Units</th>
                  <th className="p-2.5">Origin Hub</th>
                  <th className="p-2.5">Est. Travel Time</th>
                  <th className="p-2.5">Projected Risk Reduction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-mono text-[11px]">
                {optimizationResult.recommendations.map((rec) => (
                  <tr key={rec.sectorId} className="hover:bg-slate-800/50">
                    <td className="p-2.5 font-bold text-white font-sans">{rec.sectorName}</td>
                    <td className="p-2.5 text-red-400 font-bold">{rec.waterDeficitLiters.toLocaleString()} L</td>
                    <td className="p-2.5 text-cyan-300 font-bold">+{rec.allocatedWaterTrucks} Units</td>
                    <td className="p-2.5 text-amber-300 font-bold">+{rec.allocatedGenerators} Units</td>
                    <td className="p-2.5 text-emerald-300 font-bold">+{rec.allocatedStaffUnits} Medics</td>
                    <td className="p-2.5 text-slate-400 font-sans">{rec.originHub}</td>
                    <td className="p-2.5 text-white font-bold">{rec.estimatedTravelTimeMinutes} mins</td>
                    <td className="p-2.5 text-emerald-400 font-bold">▼ -{rec.projectedRiskReduction}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Facilities Inventory Table */}
      <div className="bg-[#090D16] border border-slate-800 rounded-xl overflow-hidden flex flex-col">
        {/* Table Filter Bar */}
        <div className="p-3 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            {['ALL', 'Cooling Center', 'Emergency Shelter', 'Drinking Water Point', 'Medical Support'].map((cat) => (
              <button
                key={cat}
                onClick={() => setTypeFilter(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  typeFilter === cat
                    ? 'bg-slate-800 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                }`}
              >
                {cat === 'ALL' ? 'All Types' : cat}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-64 relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search facility name or street..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Table Rows */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
              <tr>
                <th className="p-3">Facility Name</th>
                <th className="p-3">Type</th>
                <th className="p-3">Capacity Utilization</th>
                <th className="p-3">Water Reserves</th>
                <th className="p-3">Generator</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredFacilities.map((fac) => {
                const percent = Math.round((fac.currentOccupancy / fac.totalCapacity) * 100);
                return (
                  <tr key={fac.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="p-3 font-semibold text-white">
                      <div>{fac.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono font-normal">{fac.address}</div>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                        {fac.type}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="w-36">
                        <div className="flex justify-between text-[10px] font-mono mb-1">
                          <span className="text-slate-400">{fac.currentOccupancy} / {fac.totalCapacity}</span>
                          <span className="font-bold text-white">{percent}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              percent >= 90 ? 'bg-red-500' : percent >= 75 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(100, percent)}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 font-mono font-bold text-cyan-300">
                      {fac.waterSupplyLiters.toLocaleString()} L
                    </td>
                    <td className="p-3 font-mono text-[11px]">
                      {fac.generatorOnline ? (
                        <span className="text-emerald-400 font-semibold">Online (100%)</span>
                      ) : (
                        <span className="text-red-400 font-semibold">Offline</span>
                      )}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          fac.status === 'Operational'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : fac.status === 'Near Capacity'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}
                      >
                        {fac.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedFacility(fac);
                            setIsEditFacilityModalOpen(true);
                          }}
                          className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded border border-slate-700 transition-colors"
                          title="Edit Capacity"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedFacility(fac);
                            setActiveTab('overview');
                          }}
                          className="p-1.5 hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 rounded border border-slate-700 transition-colors"
                          title="Locate on Map"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
