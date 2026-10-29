import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Warehouse,
  Droplets,
  Zap,
  Activity,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export const ResourceManagementSection: React.FC = () => {
  const { facilities, setActiveTab, setPage, setSelectedFacility } = useApp();
  const [filterType, setFilterType] = useState<string>('all');

  const filteredFacilities = facilities.filter((f) => {
    if (filterType === 'all') return true;
    return f.type.toLowerCase() === filterType.toLowerCase();
  });

  const handleInspectFacility = (f: typeof facilities[0]) => {
    setSelectedFacility(f);
    setActiveTab('resources');
    setPage('dashboard');
  };

  const handleLaunchOptimizer = () => {
    setActiveTab('resources');
    setPage('dashboard');
  };

  return (
    <section id="resources" className="relative px-4 sm:px-8 py-20 bg-[#050915] border-t border-cyan-500/15">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#ff2a5f]">
                FACILITY & LOGISTICS
              </span>
              <div className="w-8 h-0.5 bg-[#ff2a5f]" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Medical & Relief Resource Management
            </h2>
            <p className="text-sm text-slate-400 mt-2 max-w-xl">
              Real-time synchronization across municipal cooling shelters, hospital ICU triage beds, and mobile generator depots.
            </p>
          </div>

          <button
            onClick={handleLaunchOptimizer}
            className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center gap-2 self-start md:self-auto"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Launch Resource Intelligence Engine</span>
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          {['all', 'shelter', 'hospital', 'staging-hub'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap ${
                filterType === type
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_15px_rgba(0,210,255,0.4)]'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {type === 'all' ? 'All Facilities (7)' : type.replace('-', ' ')}
            </button>
          ))}
        </div>

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFacilities.slice(0, 6).map((facility) => {
            const occupancyPct = Math.round((facility.currentOccupancy / facility.totalCapacity) * 100);
            return (
              <div
                key={facility.id}
                onClick={() => handleInspectFacility(facility)}
                className="p-5 rounded-2xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-400/50 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.4)] hover:-translate-y-1 cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  {/* Top line: Type and Status */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-cyan-950/80 border border-cyan-500/30 text-cyan-300">
                      {facility.type}
                    </span>
                    <span
                      className={`text-[11px] font-mono font-bold flex items-center gap-1.5 ${
                        facility.status === 'Operational'
                          ? 'text-emerald-400'
                          : facility.status === 'Near Capacity'
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {facility.status.toUpperCase()}
                    </span>
                  </div>

                  {/* Facility Name & Address */}
                  <h3 className="font-bold text-base text-white group-hover:text-cyan-300 transition-colors mb-1">
                    {facility.name}
                  </h3>
                  <div className="text-xs text-slate-400 font-mono mb-4">
                    {facility.address}
                  </div>

                  {/* Capacity Progress Bar */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-xs font-mono text-slate-300 mb-1.5">
                      <span>Shelter Beds</span>
                      <span className="font-bold">
                        {facility.currentOccupancy} / {facility.totalCapacity} ({occupancyPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          occupancyPct > 85
                            ? 'bg-[#ff2a5f]'
                            : occupancyPct > 65
                            ? 'bg-amber-400'
                            : 'bg-emerald-400'
                        }`}
                        style={{ width: `${Math.min(occupancyPct, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Key Stats Row */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                      <div className="flex items-center gap-1.5 text-slate-400 text-[10px] mb-0.5">
                        <Droplets className="w-3 h-3 text-cyan-400" />
                        <span>Water Reserve</span>
                      </div>
                      <div className="font-mono font-bold text-white text-xs">
                        {facility.waterSupplyLiters.toLocaleString()} L
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                      <div className="flex items-center gap-1.5 text-slate-400 text-[10px] mb-0.5">
                        <Zap className="w-3 h-3 text-amber-400" />
                        <span>Generators</span>
                      </div>
                      <div className="font-mono font-bold text-white text-xs">
                        {facility.generatorOnline ? 'Online (Diesel)' : 'Auxiliary'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-cyan-400 group-hover:text-cyan-300">
                  <span>Manage Allocation</span>
                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
