import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Radio,
  Truck,
  Shield,
  Clock,
  MapPin,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
  LifeBuoy,
} from 'lucide-react';

export const ResponseTeamSection: React.FC = () => {
  const { setActiveTab, setPage } = useApp();

  const teams = [
    {
      callsign: 'MEDIC-ALPHA-01',
      unitType: 'Advanced Paramedic Unit',
      operator: 'Paramedic Lt. Garcia',
      status: 'dispatched',
      sector: 'Downtown Core',
      destination: 'Community Shelter Hub 1',
      eta: '4 mins',
      equipment: 'Cardiac Monitor, Heatstroke Cooling Pods',
    },
    {
      callsign: 'RESCUE-BOAT-03',
      unitType: 'Swift Water Inundation Unit',
      operator: 'Capt. M. O’Connor',
      status: 'on-scene',
      sector: 'Bow River Basin',
      destination: 'Bridge Underpass Corridor',
      eta: '0 mins (Active)',
      equipment: 'Zodiac Raft, Sonar, Wet Suits',
    },
    {
      callsign: 'WATER-TANKER-07',
      unitType: 'Potable Water Distribution Tanker',
      operator: 'Spc. Kowalski',
      status: 'en-route',
      sector: 'Forest Lawn',
      destination: 'East Community Depot',
      eta: '7 mins',
      equipment: '20,000L Potable Water, Distribution Taps',
    },
    {
      callsign: 'GEN-ZULU-02',
      unitType: 'Mobile Emergency Generator Unit',
      operator: 'Tech Specialist Chen',
      status: 'staging',
      sector: 'Saddleridge East',
      destination: 'Substation Backup Grid',
      eta: 'Standby',
      equipment: '500kVA Cummins Diesel Generator',
    },
  ];

  const handleLaunchCAD = () => {
    setActiveTab('incidents');
    setPage('dashboard');
  };

  return (
    <section id="response-teams" className="relative px-4 sm:px-8 py-20 bg-[#070B14] border-t border-cyan-500/15">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#ff2a5f]">
                CAD FLEET MATRIX
              </span>
              <div className="w-8 h-0.5 bg-[#ff2a5f]" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Response Team Management & Dispatch
            </h2>
            <p className="text-sm text-slate-400 mt-2 max-w-xl">
              Real-time fleet tracking, automated unit dispatch routing, and proximity-based unit allocation.
            </p>
          </div>

          <button
            onClick={handleLaunchCAD}
            className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all shadow-[0_0_20px_rgba(0,210,255,0.3)] flex items-center gap-2 self-start md:self-auto"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Open CAD Incident Dispatch Queue</span>
          </button>
        </div>

        {/* Fleet Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {teams.map((team) => (
            <div
              key={team.callsign}
              className="p-5 sm:p-6 rounded-2xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-400/40 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
            >
              <div className="flex items-start justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center">
                    <Truck className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <div className="text-xs font-mono font-bold text-cyan-300">
                      {team.callsign}
                    </div>
                    <div className="text-sm font-bold text-white">{team.unitType}</div>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${
                    team.status === 'on-scene'
                      ? 'bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                      : team.status === 'dispatched'
                      ? 'bg-rose-950/80 border border-rose-500/60 text-[#ff2a5f] shadow-[0_0_10px_rgba(255,42,95,0.3)]'
                      : 'bg-blue-950/80 border border-blue-500/60 text-blue-300'
                  }`}
                >
                  ● {team.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 my-4 text-xs">
                <div>
                  <div className="text-slate-400 text-[11px] mb-1">Assigned Sector</div>
                  <div className="font-semibold text-white flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{team.sector}</span>
                  </div>
                </div>

                <div>
                  <div className="text-slate-400 text-[11px] mb-1">Target ETA</div>
                  <div className="font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{team.eta}</span>
                  </div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs">
                <span className="text-slate-400 text-[10px] font-mono uppercase block mb-1">
                  Onboard Equipment
                </span>
                <span className="text-slate-200 font-mono text-[11px]">{team.equipment}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
