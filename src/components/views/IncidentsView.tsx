import React, { useState, useMemo } from 'react';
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
  Truck,
  MapPin,
  Sparkles,
  Navigation,
  CheckCircle,
  MessageSquare,
  ArrowRight,
  ShieldAlert,
  Zap,
  Trash2,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import {
  calculateDistanceKm,
  calculateTravelEtaMinutes,
  evaluateAssetMatch,
} from '../../utils/autoDispatchEngine';

export const IncidentsView: React.FC = () => {
  const {
    incidents,
    facilities,
    sectors,
    selectedIncident,
    setSelectedIncident,
    updateIncidentState,
    deleteIncident,
    hasPermission,
    refreshData,
    dbStatus,
    setIsNewIncidentModalOpen,
    setActiveTab,
  } = useApp();

  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [operatorNote, setOperatorNote] = useState<string>('');
  const [selectedCandidateIdx, setSelectedCandidateIdx] = useState<number>(0);
  const [actionSuccessNotice, setActionSuccessNotice] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshData();
      setActionSuccessNotice('CAD Queue synchronized with Firestore database.');
      setTimeout(() => setActionSuccessNotice(null), 3000);
    } finally {
      setIsRefreshing(false);
    }
  };

  const filteredIncidents = incidents.filter((inc) => {
    const matchSev = severityFilter === 'ALL' || inc.severity === severityFilter;
    const matchStatus = statusFilter === 'ALL' || inc.status === statusFilter;
    const matchCat = categoryFilter === 'ALL' || inc.category === categoryFilter;
    const matchSearch =
      inc.title.toLowerCase().includes(search.toLowerCase()) ||
      inc.code.toLowerCase().includes(search.toLowerCase()) ||
      inc.address.toLowerCase().includes(search.toLowerCase()) ||
      (inc.assignedUnit && inc.assignedUnit.toLowerCase().includes(search.toLowerCase()));
    return matchSev && matchStatus && matchCat && matchSearch;
  });

  const activeIncident = selectedIncident || incidents[0];

  // Helper icon for incident category
  const getCategoryIcon = (category: Incident['category']) => {
    switch (category) {
      case 'Heat Stroke / Medical':
      case 'Elderly Distress':
        return <HeartPulse className="w-4 h-4 text-rose-400" />;
      case 'Urban Flash Flood':
      case 'Road Submersion':
        return <Droplets className="w-4 h-4 text-cyan-400" />;
      case 'Power Grid Failure':
        return <Zap className="w-4 h-4 text-amber-400" />;
      case 'Water Main Rupture':
        return <Droplets className="w-4 h-4 text-blue-400" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-amber-400" />;
    }
  };

  // Compute optimal auto-dispatch recommendation for the active incident
  const optimalDispatch = useMemo(() => {
    if (!activeIncident) return null;
    const incSector = sectors.find((s) => s.id === activeIncident.sectorId);
    const roadStatus = incSector?.roadAccessibilityStatus || 'Fully Open';

    const scored = facilities
      .filter((f) => f.status !== 'Temporarily Closed')
      .map((fac) => {
        const distKm = calculateDistanceKm(activeIncident.lat, activeIncident.lng, fac.lat, fac.lng);
        const eta = calculateTravelEtaMinutes(distKm, roadStatus);
        const match = evaluateAssetMatch(activeIncident.category, fac);
        const score = (match.isMatch ? 100 : 30) * 0.5 + (100 / (1 + distKm * 0.5)) * 0.5 - eta;
        return {
          facility: fac,
          distKm,
          eta,
          match,
          score: Math.round(score),
        };
      })
      .sort((a, b) => b.score - a.score);

    return {
      best: scored[0],
      alternatives: scored.slice(1, 3),
      roadStatus,
      sector: incSector,
    };
  }, [activeIncident, facilities, sectors]);

  const activeCandidate = useMemo(() => {
    if (!optimalDispatch) return null;
    if (selectedCandidateIdx === 0) return optimalDispatch.best;
    return optimalDispatch.alternatives[selectedCandidateIdx - 1] || optimalDispatch.best;
  }, [optimalDispatch, selectedCandidateIdx]);

  const handleUpdateStatus = async (newStatus: Incident['status']) => {
    if (!activeIncident) return;
    await updateIncidentState(
      activeIncident.id,
      newStatus,
      activeIncident.assignedUnit,
      activeIncident.etaMinutes,
      `CAD Incident status transitioned to ${newStatus}`,
      'CAD Duty Officer'
    );
    setActionSuccessNotice(`Status updated to ${newStatus}`);
    setTimeout(() => setActionSuccessNotice(null), 3000);
  };

  const handleAutoDispatch = async () => {
    if (!activeIncident || !activeCandidate) return;
    await updateIncidentState(
      activeIncident.id,
      'DISPATCHED',
      activeCandidate.match.assetUnitName,
      activeCandidate.eta,
      `Auto-dispatched ${activeCandidate.match.assetUnitName} from ${activeCandidate.facility.name} (~${activeCandidate.eta} min ETA)`,
      'LIFE-LINE Auto-Dispatch Engine'
    );
    setActionSuccessNotice(`Dispatched ${activeCandidate.match.assetUnitName} to scene`);
    setTimeout(() => setActionSuccessNotice(null), 4000);
  };

  const handleAddTimelineNote = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!operatorNote.trim() || !activeIncident) return;
    await updateIncidentState(
      activeIncident.id,
      activeIncident.status,
      activeIncident.assignedUnit,
      activeIncident.etaMinutes,
      operatorNote.trim(),
      'Duty Dispatcher'
    );
    setOperatorNote('');
    setActionSuccessNotice('CAD log entry recorded');
    setTimeout(() => setActionSuccessNotice(null), 3000);
  };

  const handleDeleteIncident = async () => {
    if (!activeIncident) return;
    if (!hasPermission(2)) {
      setActionSuccessNotice('Permission Denied: Deleting CAD records requires Level 2+ clearance.');
      setTimeout(() => setActionSuccessNotice(null), 4000);
      return;
    }
    setIsDeleting(true);
    try {
      await deleteIncident(activeIncident.id);
      setActionSuccessNotice(`CAD Incident ${activeIncident.code} permanently purged from database.`);
      setShowDeleteConfirm(false);
      setTimeout(() => setActionSuccessNotice(null), 4000);
    } catch (err) {
      console.error('Delete incident error:', err);
      setActionSuccessNotice('Failed to purge incident record.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Metrics
  const criticalCount = incidents.filter((i) => i.severity === 'CRITICAL' && i.status !== 'RESOLVED').length;
  const dispatchedCount = incidents.filter((i) => i.status === 'DISPATCHED' || i.status === 'ON_SCENE').length;
  const pendingCount = incidents.filter((i) => i.status === 'NEW' || i.status === 'TRIAGED').length;

  return (
    <div className="flex-1 flex flex-col xl:flex-row h-full overflow-hidden p-4 gap-4 bg-[#080C14] text-slate-100 select-none">
      {/* Left Column: CAD Incident Table & Filters */}
      <div className="flex-1 flex flex-col bg-[#090D16] border border-slate-800 rounded-xl overflow-hidden min-h-[400px]">
        {/* Top Summary Metrics Strip */}
        <div className="p-3 border-b border-slate-800 bg-slate-950/60 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
          <div className="p-2 bg-slate-900/60 rounded border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase">Active Queue</span>
            <span className="text-white font-bold text-base">{incidents.length} Records</span>
          </div>
          <div className="p-2 bg-slate-900/60 rounded border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase">Critical Priority</span>
            <span className="text-rose-400 font-bold text-base">{criticalCount} Urgent</span>
          </div>
          <div className="p-2 bg-slate-900/60 rounded border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase">Units Committed</span>
            <span className="text-cyan-300 font-bold text-base">{dispatchedCount} Dispatched</span>
          </div>
          <div className="p-2 bg-slate-900/60 rounded border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase">Pending Triage</span>
            <span className="text-amber-400 font-bold text-base">{pendingCount} Unassigned</span>
          </div>
        </div>

        {/* Top CAD Filter Strip */}
        <div className="p-3 border-b border-slate-800 flex flex-col gap-2.5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Radio className="w-4 h-4 text-red-500 animate-pulse" />
              <span className="font-bold text-white text-xs">CAD Emergency Incident Queue</span>
              <span className="px-2 py-0.5 rounded-full bg-red-600/20 text-red-400 font-mono text-[10px] font-bold">
                {filteredIncidents.length} Matching
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search code, title, address, unit..."
                  className="w-full pl-8 pr-3 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded text-xs transition-colors shrink-0 disabled:opacity-50"
                title="Synchronize queue with Cloud Firestore"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Sync DB</span>
              </button>

              <button
                onClick={() => setIsNewIncidentModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded transition-all shrink-0 shadow-lg shadow-red-600/20"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New 911 Call</span>
              </button>
            </div>
          </div>

          {/* Quick Filter Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80 text-[11px] font-mono">
            {/* Severity Filter */}
            <div className="flex items-center gap-1 overflow-x-auto">
              <span className="text-slate-400 uppercase text-[10px] mr-1">Severity:</span>
              {['ALL', 'CRITICAL', 'ELEVATED', 'MODERATE'].map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-2 py-0.5 rounded transition-all ${
                    severityFilter === sev
                      ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1 overflow-x-auto">
              <span className="text-slate-400 uppercase text-[10px] mr-1">Status:</span>
              {['ALL', 'NEW', 'TRIAGED', 'DISPATCHED', 'ON_SCENE', 'RESOLVED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2 py-0.5 rounded transition-all ${
                    statusFilter === st
                      ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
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
              {filteredIncidents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertTriangle className="w-6 h-6 text-slate-500" />
                      <div className="font-semibold text-white text-xs">No incidents match active CAD filters</div>
                      <p className="text-[11px] text-slate-500 max-w-xs font-sans">
                        No active 911 emergency records match the selected severity, status, or search terms.
                      </p>
                      <button
                        onClick={() => {
                          setSeverityFilter('ALL');
                          setStatusFilter('ALL');
                          setCategoryFilter('ALL');
                          setSearch('');
                        }}
                        className="mt-1 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded text-xs font-semibold font-sans transition-colors"
                      >
                        Reset All CAD Filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredIncidents.map((inc) => {
                  const isSelected = activeIncident?.id === inc.id;
                  return (
                    <tr
                      key={inc.id}
                      onClick={() => {
                        setSelectedIncident(inc);
                        setSelectedCandidateIdx(0);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-slate-800 text-white' : 'hover:bg-slate-900/60 text-slate-300'
                      }`}
                    >
                      <td className="p-2.5 font-bold text-cyan-300">{inc.code}</td>
                      <td className="p-2.5 font-sans font-semibold text-white flex items-center gap-1.5">
                        {getCategoryIcon(inc.category)}
                        <span>{inc.category}</span>
                      </td>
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
                      <td className="p-2.5 text-slate-300 font-sans truncate max-w-[140px]">
                        {inc.assignedUnit || <span className="text-slate-500 italic">Unassigned</span>}
                      </td>
                      <td className="p-2.5 text-right text-slate-500 font-sans">{inc.reportedAt}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right Column: Selected Incident Triage & Auto-Dispatch Console */}
      {activeIncident && (
        <div className="w-full xl:w-[420px] bg-[#090D16] border border-slate-800 rounded-xl flex flex-col p-4 shrink-0 overflow-y-auto gap-3.5">
          {/* Action Success Notice */}
          {actionSuccessNotice && (
            <div className="p-2.5 bg-emerald-950/80 border border-emerald-500/40 rounded-lg text-xs text-emerald-300 flex items-center gap-2 animate-fade-in font-mono">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{actionSuccessNotice}</span>
            </div>
          )}

          {/* Header */}
          <div className="pb-3 border-b border-slate-800">
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-xs font-bold text-red-400">{activeIncident.code}</span>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                  {activeIncident.severity}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
                  {activeIncident.status}
                </span>
              </div>
            </div>
            <h3 className="font-bold text-white text-base leading-snug">{activeIncident.title}</h3>
            <div className="text-[11px] text-slate-400 font-mono mt-1 flex items-center justify-between">
              <span>{activeIncident.address}</span>
              <button
                onClick={() => {
                  setSelectedIncident(activeIncident);
                  setActiveTab('live-map');
                }}
                className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-sans text-xs underline"
              >
                <MapPin className="w-3 h-3" />
                <span>Locate on Map</span>
              </button>
            </div>
          </div>

          {/* AI Auto-Dispatch Recommendation Card */}
          {optimalDispatch && activeCandidate && (
            <div className="p-3 bg-gradient-to-b from-slate-900 to-slate-900/90 border border-cyan-500/30 rounded-xl text-xs flex flex-col gap-2 shadow-lg">
              <div className="flex items-center justify-between text-cyan-300 font-bold border-b border-slate-800 pb-1.5">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>AI Auto-Dispatch Recommendation</span>
                </div>
                <div className="font-mono text-[11px] text-white">
                  {activeCandidate.distKm} km · ~{activeCandidate.eta} min ETA
                </div>
              </div>

              <div>
                <div className="font-bold text-white text-sm flex items-center justify-between">
                  <span>{activeCandidate.match.assetUnitName}</span>
                  <span className="text-[10px] font-mono text-cyan-300 px-1.5 py-0.2 bg-cyan-500/10 rounded border border-cyan-500/20">
                    {activeCandidate.match.assetType}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Staged from <strong className="text-slate-200">{activeCandidate.facility.name}</strong>
                </div>
                <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                  {activeCandidate.match.matchNotes}
                </p>
              </div>

              {/* Candidate Depot Switcher */}
              {optimalDispatch.alternatives.length > 0 && (
                <div className="flex items-center gap-1 pt-1.5 border-t border-slate-800 font-mono text-[10px]">
                  <span className="text-slate-500 uppercase mr-1">Origin:</span>
                  <button
                    onClick={() => setSelectedCandidateIdx(0)}
                    className={`px-2 py-0.5 rounded transition-all ${
                      selectedCandidateIdx === 0
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    ⭐ Optimal Hub
                  </button>
                  {optimalDispatch.alternatives.map((alt, idx) => (
                    <button
                      key={alt.facility.id}
                      onClick={() => setSelectedCandidateIdx(idx + 1)}
                      className={`px-2 py-0.5 rounded transition-all ${
                        selectedCandidateIdx === idx + 1
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Alt {idx + 1} (+{alt.eta - optimalDispatch.best.eta}m)
                    </button>
                  ))}
                </div>
              )}

              {/* Auto-Dispatch Execution Button */}
              <button
                onClick={handleAutoDispatch}
                className="w-full py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-1.5 mt-1"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>
                  {activeIncident.status === 'DISPATCHED'
                    ? 'Reassign & Dispatch Candidate'
                    : 'Auto-Dispatch Recommended Unit'}
                </span>
              </button>
            </div>
          )}

          {/* Caller & Telemetry Box */}
          <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-lg text-xs space-y-1.5 font-mono text-[11px]">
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
            <div className="flex justify-between">
              <span className="text-slate-400">Arterial Route State:</span>
              <span className="text-emerald-400 font-bold">{optimalDispatch?.roadStatus || 'Fully Open'}</span>
            </div>
          </div>

          {/* Description */}
          <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-xs text-slate-300 leading-relaxed">
            {activeIncident.description}
          </div>

          {/* Dispatch Action Buttons */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
              Update CAD Status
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

            {/* Authorized Incident Purge / Delete Control */}
            <div className="pt-1">
              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full py-1 text-slate-500 hover:text-rose-400 text-[11px] font-mono flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Purge Record from Database</span>
                </button>
              ) : (
                <div className="p-2 bg-rose-950/40 border border-rose-500/40 rounded-lg text-xs space-y-2 animate-in fade-in">
                  <div className="flex items-center gap-1.5 text-rose-300 font-semibold text-[11px]">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>Permanently delete {activeIncident.code} from Firestore?</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleDeleteIncident}
                      disabled={isDeleting}
                      className="flex-1 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded font-bold text-[11px] transition-colors disabled:opacity-50"
                    >
                      {isDeleting ? 'Deleting...' : 'Confirm Purge'}
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-semibold text-[11px] transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Operator Radio & CAD Note Form */}
          <form onSubmit={handleAddTimelineNote} className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
              Log Radio / Field Update
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={operatorNote}
                onChange={(e) => setOperatorNote(e.target.value)}
                placeholder="Record dispatch radio transmission or on-scene update..."
                className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                disabled={!operatorNote.trim()}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 disabled:opacity-40 rounded text-xs font-bold border border-slate-700 transition-all flex items-center gap-1"
              >
                <Send className="w-3 h-3" />
                <span>Log</span>
              </button>
            </div>
          </form>

          {/* Traceable Audit Timeline */}
          <div className="flex-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono mb-2">
              Traceable CAD Incident Timeline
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
