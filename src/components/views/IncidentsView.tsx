import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Incident } from '../../types';
import {
  Radio,
  Plus,
  Search,
  Filter,
  PhoneCall,
  Flame,
  Droplets,
  AlertTriangle,
  HeartPulse,
  Clock,
  Shield,
  CheckCircle2,
  Send,
} from 'lucide-react';

export const IncidentsView: React.FC = () => {
  const {
    incidents,
    selectedIncident,
    setSelectedIncident,
    updateIncidentState,
    setIsNewIncidentModalOpen,
  } = useApp();

  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [operatorNote, setOperatorNote] = useState<string>('');

  const filteredIncidents = incidents.filter((inc) => {
    const matchSev = severityFilter === 'ALL' || inc.severity === severityFilter;
    const matchStatus = statusFilter === 'ALL' || inc.status === statusFilter;
    const matchSearch =
      inc.title.toLowerCase().includes(search.toLowerCase()) ||
      inc.code.toLowerCase().includes(search.toLowerCase()) ||
      inc.address.toLowerCase().includes(search.toLowerCase());
    return matchSev && matchStatus && matchSearch;
  });

  const activeIncident = selectedIncident || incidents[0];

  const handleUpdateStatus = (newStatus: Incident['status']) => {
    if (!activeIncident) return;
    updateIncidentState(activeIncident.id, newStatus, activeIncident.assignedUnit, activeIncident.etaMinutes);
  };

  const handleAddTimelineNote = () => {
    if (!operatorNote.trim() || !activeIncident) return;
    updateIncidentState(activeIncident.id, activeIncident.status, activeIncident.assignedUnit, activeIncident.etaMinutes);
    setOperatorNote('');
  };

  return (
    <div className="flex-1 flex flex-col xl:flex-row h-full overflow-hidden p-4 gap-4 bg-[#080C14] text-slate-100 select-none">
      {/* Left Column: CAD Incident Table & Filters */}
      <div className="flex-1 flex flex-col bg-[#090D16] border border-slate-800 rounded-xl overflow-hidden min-h-[400px]">
        {/* Top CAD Filter Strip */}
        <div className="p-3 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Radio className="w-4 h-4 text-red-500 animate-pulse" />
            <span className="font-bold text-white text-xs">CAD Incident Queue</span>
            <span className="px-2 py-0.5 rounded-full bg-red-600/20 text-red-400 font-mono text-[10px] font-bold">
              {filteredIncidents.length} Records
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search CAD records..."
                className="w-full pl-8 pr-3 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              onClick={() => setIsNewIncidentModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded transition-all shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Incident</span>
            </button>
          </div>
        </div>

        {/* Incidents List Table */}
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800 sticky top-0 z-10">
              <tr>
                <th className="p-2.5">CAD Code</th>
                <th className="p-2.5">Category</th>
                <th className="p-2.5">Location</th>
                <th className="p-2.5">Severity</th>
                <th className="p-2.5">Status</th>
                <th className="p-2.5">Assigned Unit</th>
                <th className="p-2.5 text-right">Age</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-mono text-[11px]">
              {filteredIncidents.map((inc) => {
                const isSelected = activeIncident?.id === inc.id;
                return (
                  <tr
                    key={inc.id}
                    onClick={() => setSelectedIncident(inc)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-slate-800 text-white' : 'hover:bg-slate-900/60 text-slate-300'
                    }`}
                  >
                    <td className="p-2.5 font-bold text-cyan-300">{inc.code}</td>
                    <td className="p-2.5 font-sans font-semibold text-white">{inc.category}</td>
                    <td className="p-2.5 text-slate-400 truncate max-w-[140px] font-sans">{inc.address}</td>
                    <td className="p-2.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          inc.severity === 'CRITICAL'
                            ? 'bg-red-500/20 text-red-400'
                            : inc.severity === 'ELEVATED'
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {inc.severity}
                      </span>
                    </td>
                    <td className="p-2.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                          inc.status === 'ON_SCENE'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : inc.status === 'DISPATCHED'
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {inc.status}
                      </span>
                    </td>
                    <td className="p-2.5 text-slate-300 font-sans">{inc.assignedUnit || 'Unassigned'}</td>
                    <td className="p-2.5 text-right text-slate-500 font-sans">{inc.reportedAt}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right Column: Selected Incident Triage & Dispatch Console */}
      {activeIncident && (
        <div className="w-full xl:w-96 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col p-4 shrink-0 overflow-y-auto">
          {/* Header */}
          <div className="pb-3 border-b border-slate-800 mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-xs font-bold text-red-400">{activeIncident.code}</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                {activeIncident.severity}
              </span>
            </div>
            <h3 className="font-bold text-white text-base leading-snug">{activeIncident.title}</h3>
            <div className="text-[11px] text-slate-400 font-mono mt-1">{activeIncident.address}</div>
          </div>

          {/* Caller & Audio Dispatch Simulator */}
          <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-lg mb-3 text-xs space-y-1.5 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Caller / CAD Origin:</span>
              <span className="text-cyan-300">{activeIncident.callerName} ({activeIncident.callerPhone})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Assigned Unit:</span>
              <span className="text-amber-300 font-bold">{activeIncident.assignedUnit || 'No Unit Assigned'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">ETA to Scene:</span>
              <span className="text-white font-bold">{activeIncident.etaMinutes ?? 4} minutes</span>
            </div>
          </div>

          {/* Description */}
          <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-xs text-slate-300 leading-relaxed mb-4">
            {activeIncident.description}
          </div>

          {/* Dispatch Action Buttons */}
          <div className="space-y-2 mb-4">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Change CAD Status
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => handleUpdateStatus('DISPATCHED')}
                className={`py-1.5 rounded text-xs font-semibold border transition-all ${
                  activeIncident.status === 'DISPATCHED'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                Dispatched
              </button>
              <button
                onClick={() => handleUpdateStatus('ON_SCENE')}
                className={`py-1.5 rounded text-xs font-semibold border transition-all ${
                  activeIncident.status === 'ON_SCENE'
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                On Scene
              </button>
              <button
                onClick={() => handleUpdateStatus('RESOLVED')}
                className={`py-1.5 rounded text-xs font-semibold border transition-all ${
                  activeIncident.status === 'RESOLVED'
                    ? 'bg-slate-700 text-white border-slate-600 font-bold'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                Resolved
              </button>
            </div>
          </div>

          {/* Traceable Audit Timeline */}
          <div className="flex-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Traceable CAD Audit Log
            </div>
            <div className="space-y-2 border-l border-slate-800 pl-3">
              {activeIncident.timeline.map((item, idx) => (
                <div key={idx} className="relative text-[11px]">
                  <span className="absolute -left-[17px] top-1 w-2 h-2 rounded-full bg-cyan-400"></span>
                  <div className="text-slate-400 font-mono text-[10px]">{item.time}</div>
                  <div className="text-white font-medium">{item.action}</div>
                  <div className="text-[10px] text-slate-500 font-mono">Actor: {item.actor}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
