import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Compass,
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldAlert,
  CheckCircle,
  Truck,
  RotateCw,
} from 'lucide-react';

export const RouteAccessibilityView: React.FC = () => {
  const [closures, setClosures] = useState([
    {
      id: 'CLS-01',
      road: 'Bow River Trail & 4th St NW Bridge',
      type: 'Bridge Out / Submerged',
      severity: 'CRITICAL',
      waterDepth: '0.9m',
      alternate: 'Detour via 14th St NW Corridor (+14 mins)',
      status: 'CLOSED',
      reportedAt: '24 mins ago',
    },
    {
      id: 'CLS-02',
      road: 'Centre St Underpass & 9th Ave SE',
      type: 'Stormwater Backflow',
      severity: 'ELEVATED',
      waterDepth: '0.4m',
      alternate: 'Reroute via Macleod Trail North (+6 mins)',
      status: 'RESTRICTED',
      reportedAt: '42 mins ago',
    },
    {
      id: 'CLS-03',
      road: '5th Ave & 8th St SW',
      type: 'Fallen Tree on Utility Wire',
      severity: 'MODERATE',
      waterDepth: 'N/A',
      alternate: 'Use 6th Ave One-Way (+3 mins)',
      status: 'SINGLE LANE OPEN',
      reportedAt: '15 mins ago',
    },
  ]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto p-4 gap-4 bg-[#080C14] text-slate-100 select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Live Route Accessibility & Emergency Corridors</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time arterial obstructions, bridge inundation clearances, and dynamic fleet dispatch detours.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-800 text-slate-300 rounded-lg text-xs font-mono">
            <RotateCw className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
            <span>Traffic Sensor Feed Live</span>
          </span>
        </div>
      </div>

      {/* Road Closures Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {closures.map((cls) => (
          <div key={cls.id} className="p-3.5 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs text-red-400 font-bold">{cls.id}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    cls.severity === 'CRITICAL'
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {cls.status}
                </span>
              </div>
              <h4 className="font-bold text-white text-sm leading-snug">{cls.road}</h4>
              <div className="text-xs text-slate-300 mt-1 font-mono">
                Hazard: <span className="text-amber-400">{cls.type}</span> (Depth: {cls.waterDepth})
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-mono block">Recommended Emergency Bypass:</span>
              <div className="text-xs text-cyan-300 font-medium mt-0.5">{cls.alternate}</div>
              <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono mt-2">
                <span>Reported {cls.reportedAt}</span>
                <span className="text-emerald-400 font-semibold">CAD Verified</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Emergency Routing Corridor Performance Matrix */}
      <div className="bg-[#090D16] border border-slate-800 rounded-xl overflow-hidden flex flex-col">
        <div className="p-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-white text-xs">Dispatch Response Times by Destination Sector</h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Routing Origin: Eau Claire Depot & Station 01</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
              <tr>
                <th className="p-3">Destination Sector</th>
                <th className="p-3">Primary Arterial</th>
                <th className="p-3">Nominal Travel ETA</th>
                <th className="p-3">Current Active ETA</th>
                <th className="p-3">Delay Delta</th>
                <th className="p-3">Corridor Clearance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-mono text-[11px]">
              <tr className="hover:bg-slate-900/40">
                <td className="p-3 font-sans font-bold text-white">Downtown Core</td>
                <td className="p-3 text-slate-300">4th Ave SW & 6th Ave SW</td>
                <td className="p-3 text-slate-400">6 mins</td>
                <td className="p-3 text-cyan-300 font-bold">8 mins</td>
                <td className="p-3 text-amber-400">+2 mins (Congestion)</td>
                <td className="p-3">
                  <span className="text-emerald-400 font-semibold">Open with Transit Priority</span>
                </td>
              </tr>
              <tr className="hover:bg-slate-900/40">
                <td className="p-3 font-sans font-bold text-white">Riverbed North Lowland</td>
                <td className="p-3 text-slate-300">4th St Bridge (BLOCKED) → 14th St Bypass</td>
                <td className="p-3 text-slate-400">9 mins</td>
                <td className="p-3 text-red-400 font-bold">28 mins</td>
                <td className="p-3 text-red-400 font-bold">+19 mins (Bridge Detour)</td>
                <td className="p-3">
                  <span className="text-red-400 font-semibold">Severe Inundation</span>
                </td>
              </tr>
              <tr className="hover:bg-slate-900/40">
                <td className="p-3 font-sans font-bold text-white">East Industrial Belt</td>
                <td className="p-3 text-slate-300">12 St SE & Blackfoot Trail</td>
                <td className="p-3 text-slate-400">11 mins</td>
                <td className="p-3 text-white font-bold">14 mins</td>
                <td className="p-3 text-amber-400">+3 mins</td>
                <td className="p-3">
                  <span className="text-emerald-400 font-semibold">Fully Open</span>
                </td>
              </tr>
              <tr className="hover:bg-slate-900/40">
                <td className="p-3 font-sans font-bold text-white">South Residential District</td>
                <td className="p-3 text-slate-300">Macleod Trail Southbound</td>
                <td className="p-3 text-slate-400">12 mins</td>
                <td className="p-3 text-white font-bold">13 mins</td>
                <td className="p-3 text-emerald-400">+1 min</td>
                <td className="p-3">
                  <span className="text-emerald-400 font-semibold">Nominal Flow</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
