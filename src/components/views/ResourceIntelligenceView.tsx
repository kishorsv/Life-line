import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Facility, ResourceOptimizationResult, Incident, AutoDispatchRecommendation, AutoDispatchAuditEntry } from '../../types';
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
  Radio,
  Flame,
  AlertTriangle,
  HeartPulse,
  Navigation,
  Compass,
  ArrowRight,
  Send,
  RotateCcw,
  Sliders,
  CheckCircle2,
  Info,
  History,
  FileText,
  Cpu,
  ChevronDown,
  ChevronUp,
  Copy,
  Scale,
  ShieldAlert,
  ExternalLink,
  Filter,
  BarChart3,
  Layers,
} from 'lucide-react';
import {
  computeAutoDispatchPlan,
  TriageMode,
  createAutoDispatchAuditEntry,
  INITIAL_AUDIT_TRAIL,
} from '../../utils/autoDispatchEngine';
import { ResourceDemandForecastChart } from './ResourceDemandForecastChart';

export const ResourceIntelligenceView: React.FC = () => {
  const {
    facilities,
    sectors,
    incidents,
    setSelectedFacility,
    setSelectedSector,
    setSelectedIncident,
    setActiveTab,
    setIsEditFacilityModalOpen,
    updateIncidentState,
  } = useApp();

  // Tab State: 'auto-dispatch' | 'forecast' | 'audit-trail' | 'facilities'
  const [activeSubTab, setActiveSubTab] = useState<'auto-dispatch' | 'forecast' | 'audit-trail' | 'facilities'>('auto-dispatch');

  // Facilities Table State
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [optimizing, setOptimizing] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<ResourceOptimizationResult | null>(null);
  const [planApproved, setPlanApproved] = useState(false);

  // Auto-Dispatch Algorithm State
  const [triageMode, setTriageMode] = useState<TriageMode>('balanced');
  const [includeAllIncidents, setIncludeAllIncidents] = useState<boolean>(true);
  const [maxRadiusKm, setMaxRadiusKm] = useState<number>(20);
  const [isSolvingDispatch, setIsSolvingDispatch] = useState<boolean>(false);
  const [batchDispatchNotice, setBatchDispatchNotice] = useState<string | null>(null);

  // Manual candidate overrides per incident: { [incidentId]: candidateIndex }
  const [candidateOverrides, setCandidateOverrides] = useState<Record<string, number>>({});

  // Audit Trail State
  const [auditTrail, setAuditTrail] = useState<AutoDispatchAuditEntry[]>(INITIAL_AUDIT_TRAIL);
  const [expandedAuditIds, setExpandedAuditIds] = useState<Set<string>>(new Set(['AUDIT-8841']));
  const [auditSearch, setAuditSearch] = useState<string>('');
  const [auditSeverityFilter, setAuditSeverityFilter] = useState<string>('ALL');
  const [auditStatusFilter, setAuditStatusFilter] = useState<string>('ALL');
  const [copiedAuditId, setCopiedAuditId] = useState<string | null>(null);

  // Compute Auto-Dispatch Recommendations using the proximity + severity algorithm
  const autoDispatchRecommendations = useMemo(() => {
    return computeAutoDispatchPlan(incidents, facilities, sectors, {
      triageMode,
      maxRadiusKm,
      includeDispatched: includeAllIncidents,
    });
  }, [incidents, facilities, sectors, triageMode, maxRadiusKm, includeAllIncidents]);

  // Facilities Filtered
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

  // Pending incidents count
  const pendingIncidentsCount = incidents.filter(
    (i) => i.status !== 'RESOLVED' && (i.status === 'NEW' || i.status === 'TRIAGED')
  ).length;

  // Filtered Audit Trail
  const filteredAuditTrail = useMemo(() => {
    return auditTrail.filter((item) => {
      const matchSeverity = auditSeverityFilter === 'ALL' || item.severity === auditSeverityFilter;
      const matchStatus = auditStatusFilter === 'ALL' || item.operatorStatus === auditStatusFilter;
      const q = auditSearch.toLowerCase();
      const matchSearch =
        !q ||
        item.incidentId.toLowerCase().includes(q) ||
        item.incidentCode.toLowerCase().includes(q) ||
        item.incidentTitle.toLowerCase().includes(q) ||
        item.assignedUnit.toLowerCase().includes(q) ||
        item.originFacility.toLowerCase().includes(q) ||
        item.aiReasoning.toLowerCase().includes(q);
      return matchSeverity && matchStatus && matchSearch;
    });
  }, [auditTrail, auditSeverityFilter, auditStatusFilter, auditSearch]);

  const toggleAuditExpanded = (id: string) => {
    setExpandedAuditIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCopyAuditRecord = (item: AutoDispatchAuditEntry) => {
    const recordText = JSON.stringify(item, null, 2);
    navigator.clipboard?.writeText(recordText);
    setCopiedAuditId(item.id);
    setTimeout(() => setCopiedAuditId(null), 2500);
  };

  // Strategy Label helper
  const getStrategyLabel = (mode: TriageMode) => {
    switch (mode) {
      case 'proximity':
        return 'Proximity First (Min ETA)';
      case 'severity':
        return 'Severity First (Critical Calls)';
      default:
        return 'Balanced (Severity × Proximity)';
    }
  };

  // Execute single auto-dispatch
  const handleExecuteDispatch = async (rec: AutoDispatchRecommendation, candidateIdx: number = 0) => {
    const candidate = candidateIdx === 0 ? rec.selectedCandidate : rec.alternativeCandidates[candidateIdx - 1];
    if (!candidate) return;

    await updateIncidentState(
      rec.incidentId,
      'DISPATCHED',
      candidate.assetUnitName,
      candidate.etaMinutes
    );

    // Create & prepend new audit entry with full AI reasoning
    const newAuditEntry = createAutoDispatchAuditEntry(
      rec,
      candidate,
      getStrategyLabel(triageMode),
      candidateIdx === 0 ? 'AUTO_APPROVED' : 'MANUAL_OVERRIDE'
    );
    setAuditTrail((prev) => [newAuditEntry, ...prev]);

    setBatchDispatchNotice(
      `Dispatched ${candidate.assetUnitName} from ${candidate.facilityName} to ${rec.incidentTitle} (ETA: ${candidate.etaMinutes} mins) — Decision logged to Audit Trail`
    );
    setTimeout(() => setBatchDispatchNotice(null), 6000);
  };

  // Execute batch auto-dispatch for all pending incidents
  const handleExecuteBatchDispatch = async () => {
    setIsSolvingDispatch(true);
    let dispatchedCount = 0;
    const newAuditRecords: AutoDispatchAuditEntry[] = [];

    for (const rec of autoDispatchRecommendations) {
      if (rec.status !== 'DISPATCHED' && rec.status !== 'ON_SCENE') {
        const overrideIdx = candidateOverrides[rec.incidentId] || 0;
        const candidate = overrideIdx === 0 ? rec.selectedCandidate : rec.alternativeCandidates[overrideIdx - 1];
        if (candidate) {
          await updateIncidentState(
            rec.incidentId,
            'DISPATCHED',
            candidate.assetUnitName,
            candidate.etaMinutes
          );

          const auditRecord = createAutoDispatchAuditEntry(
            rec,
            candidate,
            getStrategyLabel(triageMode),
            overrideIdx === 0 ? 'AUTO_APPROVED' : 'MANUAL_OVERRIDE'
          );
          newAuditRecords.push(auditRecord);
          dispatchedCount++;
        }
      }
    }

    if (newAuditRecords.length > 0) {
      setAuditTrail((prev) => [...newAuditRecords, ...prev]);
    }

    setIsSolvingDispatch(false);
    setBatchDispatchNotice(`Successfully auto-dispatched ${dispatchedCount} optimal asset units and recorded decisions in Audit Trail.`);
    setTimeout(() => setBatchDispatchNotice(null), 6000);
  };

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

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto p-4 gap-4 bg-[#080C14] text-slate-100 select-none">
      {/* Top Header & Navigation Segment */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
            <h2 className="text-xl font-bold text-white tracking-tight">
              Emergency Resource & Dispatch Intelligence
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Geodesic proximity solver, 24h predictive demand vs. asset trends, and auditable AI dispatch logs.
          </p>
        </div>

        {/* Sub-Tab Navigation Bar */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveSubTab('auto-dispatch')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeSubTab === 'auto-dispatch'
                ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Auto-Dispatch CAD Engine</span>
            {pendingIncidentsCount > 0 && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  activeSubTab === 'auto-dispatch'
                    ? 'bg-slate-950 text-cyan-300'
                    : 'bg-red-500 text-white'
                }`}
              >
                {pendingIncidentsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveSubTab('forecast')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeSubTab === 'forecast'
                ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>24h Demand vs. Assets</span>
          </button>

          <button
            onClick={() => setActiveSubTab('audit-trail')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeSubTab === 'audit-trail'
                ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Audit Trail & AI Reasoning</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                activeSubTab === 'audit-trail'
                  ? 'bg-slate-950 text-cyan-300'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {auditTrail.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('facilities')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeSubTab === 'facilities'
                ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Warehouse className="w-3.5 h-3.5" />
            <span>Facility Network & Reserves</span>
          </button>
        </div>
      </div>

      {/* Global Toast / Action Notice */}
      {batchDispatchNotice && (
        <div className="p-3 bg-cyan-950/80 border border-cyan-500/50 rounded-xl text-xs text-cyan-200 flex items-center justify-between shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
            <span>{batchDispatchNotice}</span>
          </div>
          <button
            onClick={() => setBatchDispatchNotice(null)}
            className="text-slate-400 hover:text-white text-xs px-2 py-0.5"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 1. AUTO-DISPATCH TAB CONTENT */}
      {/* ============================================================== */}
      {activeSubTab === 'auto-dispatch' && (
        <div className="flex flex-col gap-4">
          {/* Top KPI Cards for Dispatch Readiness */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Active CAD Incidents</span>
                <Radio className="w-4 h-4 text-rose-400" />
              </div>
              <div className="text-xl font-bold font-mono text-white mt-1">
                {autoDispatchRecommendations.length}
              </div>
              <div className="text-[11px] text-rose-400 font-mono mt-0.5">
                {pendingIncidentsCount} Pending Immediate Triage
              </div>
            </div>

            <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Mean Response ETA</span>
                <Clock className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-xl font-bold font-mono text-cyan-300 mt-1">
                {autoDispatchRecommendations.length > 0
                  ? (
                      autoDispatchRecommendations.reduce((sum, r) => sum + r.selectedCandidate.etaMinutes, 0) /
                      autoDispatchRecommendations.length
                    ).toFixed(1)
                  : '0.0'}{' '}
                mins
              </div>
              <div className="text-[11px] text-cyan-400 font-mono mt-0.5">
                Geodesic transit + siren velocity
              </div>
            </div>

            <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Critical Priority Match</span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
                100%
              </div>
              <div className="text-[11px] text-emerald-400 font-mono mt-0.5">
                Specialized asset pairing active
              </div>
            </div>

            <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Logged Audit Records</span>
                <History className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-xl font-bold font-mono text-white mt-1">
                {auditTrail.length} Logged
              </div>
              <div className="text-[11px] text-blue-400 font-mono mt-0.5">
                Verifiable reasoning & rejected alts
              </div>
            </div>
          </div>

          {/* Mini-Banner linking to 24h Demand Trend Forecast */}
          <div className="p-3 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-cyan-400">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <span>24-Hour Projected Resource Strain Trendline</span>
                  <span className="px-1.5 py-0.2 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded text-[10px] font-mono">
                    Peak Deficit: +6h
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Predicted demand exceeds local available assets between 16:00 and 21:00. Pre-positioning advised before evening rush.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveSubTab('forecast')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold rounded-lg border border-slate-700 whitespace-nowrap transition-all"
            >
              <span>Inspect 24h Trend Chart</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Algorithm Controls & Configuration Deck */}
          <div className="p-3.5 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>Solver Strategy:</span>
              </span>

              {/* Triage Mode Selector */}
              <div className="inline-flex bg-slate-900 border border-slate-800 rounded-lg p-0.5">
                <button
                  onClick={() => setTriageMode('balanced')}
                  className={`px-2.5 py-1 text-xs rounded font-medium transition-all ${
                    triageMode === 'balanced'
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Balanced (Severity × Proximity)
                </button>
                <button
                  onClick={() => setTriageMode('proximity')}
                  className={`px-2.5 py-1 text-xs rounded font-medium transition-all ${
                    triageMode === 'proximity'
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Proximity First (Min ETA)
                </button>
                <button
                  onClick={() => setTriageMode('severity')}
                  className={`px-2.5 py-1 text-xs rounded font-medium transition-all ${
                    triageMode === 'severity'
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Severity First (Critical Calls)
                </button>
              </div>

              {/* Incident Scope Toggle */}
              <button
                onClick={() => setIncludeAllIncidents(!includeAllIncidents)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                  includeAllIncidents
                    ? 'bg-slate-800 border-cyan-500/40 text-cyan-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {includeAllIncidents ? 'Scope: All Active' : 'Scope: Unassigned Only'}
              </button>
            </div>

            {/* Execution Buttons */}
            <div className="flex items-center gap-2 w-full lg:w-auto justify-end">
              <button
                onClick={() => setActiveSubTab('audit-trail')}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-medium rounded-lg border border-slate-700 transition-all"
              >
                <History className="w-3.5 h-3.5" />
                <span>View Audit Trail ({auditTrail.length})</span>
              </button>

              <button
                onClick={handleExecuteBatchDispatch}
                disabled={isSolvingDispatch || autoDispatchRecommendations.length === 0}
                className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs rounded-lg shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSolvingDispatch ? 'Dispatching Units...' : 'Batch Dispatch All Recommended'}</span>
              </button>
            </div>
          </div>

          {/* Auto-Dispatch Recommendation Cards */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
            {autoDispatchRecommendations.map((rec) => {
              const selectedIdx = candidateOverrides[rec.incidentId] || 0;
              const activeCandidate =
                selectedIdx === 0 ? rec.selectedCandidate : rec.alternativeCandidates[selectedIdx - 1];

              const isDispatched = rec.status === 'DISPATCHED' || rec.status === 'ON_SCENE';

              return (
                <div
                  key={rec.incidentId}
                  className={`p-4 bg-[#090D16] border rounded-xl flex flex-col justify-between transition-all ${
                    rec.severity === 'CRITICAL'
                      ? 'border-red-900/40 hover:border-red-700/60'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Top Bar: Priority Score & Incident Details */}
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Priority Score Gauge */}
                        <div className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-white flex items-center gap-1.5">
                          <span className="text-[10px] text-slate-400 uppercase">Priority</span>
                          <span
                            className={
                              rec.priorityScore >= 90
                                ? 'text-red-400'
                                : rec.priorityScore >= 70
                                ? 'text-amber-400'
                                : 'text-cyan-400'
                            }
                          >
                            {rec.priorityScore}
                          </span>
                        </div>

                        {/* Severity Badge */}
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                            rec.severity === 'CRITICAL'
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : rec.severity === 'ELEVATED'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          }`}
                        >
                          {rec.severity}
                        </span>

                        {/* Status Badge */}
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            isDispatched
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {rec.status}
                        </span>

                        <span className="text-[11px] font-mono text-slate-400">{rec.incidentCode}</span>
                      </div>

                      <button
                        onClick={() => {
                          const targetIncident = incidents.find((i) => i.id === rec.incidentId);
                          if (targetIncident) setSelectedIncident(targetIncident);
                          setActiveTab('live-map');
                        }}
                        className="text-slate-400 hover:text-cyan-400 p-1 rounded hover:bg-slate-800 transition-colors"
                        title="Locate Incident on Live Map"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Incident Title */}
                    <div className="flex items-start gap-2 mb-2">
                      <div className="mt-0.5">{getCategoryIcon(rec.category)}</div>
                      <div>
                        <h4 className="text-sm font-bold text-white leading-tight">{rec.incidentTitle}</h4>
                        <div className="text-xs text-slate-400 font-mono mt-0.5 flex items-center gap-1.5 flex-wrap">
                          <span>{rec.address}</span>
                          <span>·</span>
                          <span className="text-slate-300 font-semibold">{rec.sectorId}</span>
                        </div>
                      </div>
                    </div>

                    {/* Optimal Asset Allocation Recommendation Card */}
                    <div className="p-3 bg-slate-900/90 border border-cyan-500/30 rounded-lg my-2">
                      <div className="flex items-center justify-between text-xs text-cyan-300 font-bold mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Optimal Asset Allocation</span>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[11px]">
                          <span className="text-white font-bold">{activeCandidate.distanceKm} km</span>
                          <span>·</span>
                          <span className="text-emerald-400 font-bold">~{activeCandidate.etaMinutes} min ETA</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-white">{activeCandidate.assetUnitName}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 bg-cyan-500/10 text-cyan-300 rounded border border-cyan-500/20">
                          {activeCandidate.assetType}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 mb-1.5">
                        Staged from <span className="text-slate-200 font-medium">{activeCandidate.facilityName}</span>
                      </div>

                      <p className="text-[11px] text-slate-300 leading-relaxed border-t border-slate-800 pt-1.5">
                        {activeCandidate.notes}
                      </p>
                    </div>

                    {/* Candidate Override Options (Alternative Depots) */}
                    {rec.alternativeCandidates.length > 0 && (
                      <div className="mt-2 text-xs">
                        <div className="text-[10px] text-slate-400 uppercase font-mono mb-1">
                          Candidate Origin Depots:
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            onClick={() =>
                              setCandidateOverrides((prev) => ({ ...prev, [rec.incidentId]: 0 }))
                            }
                            className={`px-2 py-1 rounded text-[11px] font-mono border transition-all ${
                              selectedIdx === 0
                                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 font-bold'
                                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                            }`}
                          >
                            ⭐ Top Pick: {rec.selectedCandidate.facilityName.split(' ')[0]} (
                            {rec.selectedCandidate.distanceKm}km, {rec.selectedCandidate.etaMinutes}m)
                          </button>

                          {rec.alternativeCandidates.map((alt, altIdx) => (
                            <button
                              key={alt.facilityId}
                              onClick={() =>
                                setCandidateOverrides((prev) => ({
                                  ...prev,
                                  [rec.incidentId]: altIdx + 1,
                                }))
                              }
                              className={`px-2 py-1 rounded text-[11px] font-mono border transition-all ${
                                selectedIdx === altIdx + 1
                                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 font-bold'
                                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                              }`}
                            >
                              Alt {altIdx + 1}: {alt.facilityName.split(' ')[0]} ({alt.distanceKm}km,{' '}
                              {alt.etaMinutes}m)
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Action Footer */}
                  <div className="pt-3 border-t border-slate-800/80 mt-3 flex items-center justify-between gap-2">
                    <div className="text-[11px] font-mono text-slate-400">
                      {isDispatched ? (
                        <span className="flex items-center gap-1 text-emerald-400">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>En Route: {rec.currentAssignedUnit || activeCandidate.assetUnitName}</span>
                        </span>
                      ) : (
                        <span>Awaiting Operator Confirmation</span>
                      )}
                    </div>

                    <button
                      onClick={() => handleExecuteDispatch(rec, selectedIdx)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold shadow transition-all ${
                        isDispatched
                          ? 'bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30'
                          : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-cyan-500/20'
                      }`}
                    >
                      <Send className="w-3 h-3" />
                      <span>{isDispatched ? 'Re-Dispatch / Reassign' : 'Confirm Auto-Dispatch'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick link banner to Audit Trail */}
          <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-cyan-400" />
              <div>
                <span className="text-xs font-semibold text-white">Auditable Dispatch History</span>
                <span className="text-xs text-slate-400 ml-2">
                  {auditTrail.length} auto-dispatch decisions logged with full AI explanations and rejected candidate reasoning.
                </span>
              </div>
            </div>
            <button
              onClick={() => setActiveSubTab('audit-trail')}
              className="flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300 px-3 py-1 hover:bg-slate-800 rounded transition-all"
            >
              <span>Open Audit Trail</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. 24H PREDICTIVE DEMAND VS ASSET FORECAST TAB (RECHARTS) */}
      {/* ============================================================== */}
      {activeSubTab === 'forecast' && (
        <div className="flex flex-col gap-4">
          {/* Main Recharts Trend Line Graph */}
          <ResourceDemandForecastChart />

          {/* Sector Deficit & Resource Mitigation Matrix */}
          <div className="p-4 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <span>Sector Resource Balance & Vulnerability Deficit Matrix</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Projections cross-referenced with building density (BBC), surface temperature (LST), and vulnerable senior population.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setActiveSubTab('facilities');
                    handleRunOptimization();
                  }}
                  className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg shadow transition-all flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Run Simplex Rebalancing</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {sectors.map((sec) => {
                const waterDeficit = Math.max(0, sec.requiredWaterLiters - sec.availableWaterLiters);
                const isCritical = sec.category === 'Critical';

                return (
                  <div
                    key={sec.id}
                    className={`p-3 rounded-lg border flex flex-col justify-between ${
                      isCritical
                        ? 'bg-red-950/20 border-red-900/40'
                        : 'bg-slate-900/60 border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-white">{sec.name.split('/')[0]}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                            isCritical ? 'text-red-400 bg-red-500/10' : 'text-cyan-400 bg-cyan-500/10'
                          }`}
                        >
                          {sec.category}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        Pop: {sec.population.toLocaleString()} (Vulnerable: {sec.vulnerablePopulation.toLocaleString()})
                      </div>

                      <div className="mt-2 space-y-1 font-mono text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Peak Temp (LST):</span>
                          <span className="text-rose-400 font-bold">{sec.lst}°C</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Water Deficit:</span>
                          <span className={waterDeficit > 10000 ? 'text-red-400 font-bold' : 'text-slate-200'}>
                            {waterDeficit.toLocaleString()} L
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Shelter Avail:</span>
                          <span className="text-cyan-300 font-bold">{sec.availableShelterCapacity} beds</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-400">
                      {isCritical ? (
                        <span className="text-rose-300 font-semibold">Immediate mobile water tender staging required.</span>
                      ) : (
                        <span>Monitored arterial flow nominal.</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. AUDIT TRAIL TAB CONTENT */}
      {/* ============================================================== */}
      {activeSubTab === 'audit-trail' && (
        <div className="flex flex-col gap-4">
          {/* Audit Metrics Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Total Logged Decisions</span>
                <FileText className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-xl font-bold font-mono text-white mt-1">
                {auditTrail.length}
              </div>
              <div className="text-[11px] text-cyan-400 font-mono mt-0.5">
                Active Operational Shift
              </div>
            </div>

            <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>AI Auto-Approval Rate</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
                {auditTrail.length > 0
                  ? Math.round(
                      (auditTrail.filter((a) => a.operatorStatus === 'AUTO_APPROVED').length /
                        auditTrail.length) *
                        100
                    )
                  : 100}
                %
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                {auditTrail.filter((a) => a.operatorStatus === 'MANUAL_OVERRIDE').length} Manual Overrides
              </div>
            </div>

            <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Mean Decision Urgency</span>
                <Scale className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-xl font-bold font-mono text-amber-400 mt-1">
                {auditTrail.length > 0
                  ? (
                      auditTrail.reduce((sum, a) => sum + a.priorityScore, 0) / auditTrail.length
                    ).toFixed(1)
                  : '0.0'}{' '}
                / 100
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-0.5">Multi-criteria urgency score</div>
            </div>

            <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>CAD Log State</span>
                <ShieldCheck className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-xl font-bold font-mono text-blue-400 mt-1">
                SYNCHRONIZED
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                Verifiable audit trail active
              </div>
            </div>
          </div>

          {/* Audit Search & Filter Bar */}
          <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Search Box */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Search audit trail by incident ID, code, unit, hub, or AI logic..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Severity Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <span className="text-[11px] text-slate-400 font-mono uppercase mr-1">Severity:</span>
              {['ALL', 'CRITICAL', 'ELEVATED', 'MODERATE'].map((sev) => (
                <button
                  key={sev}
                  onClick={() => setAuditSeverityFilter(sev)}
                  className={`px-2 py-1 rounded text-[11px] font-mono transition-all ${
                    auditSeverityFilter === sev
                      ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40 font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <span className="text-[11px] text-slate-400 font-mono uppercase mr-1">Status:</span>
              {[
                { id: 'ALL', label: 'All' },
                { id: 'AUTO_APPROVED', label: 'Auto-Approved' },
                { id: 'MANUAL_OVERRIDE', label: 'Override' },
                { id: 'EXECUTED', label: 'Executed' },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setAuditStatusFilter(st.id)}
                  className={`px-2 py-1 rounded text-[11px] font-mono transition-all ${
                    auditStatusFilter === st.id
                      ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40 font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Audit Records Feed */}
          {filteredAuditTrail.length === 0 ? (
            <div className="p-8 bg-[#090D16] border border-slate-800 rounded-xl text-center flex flex-col items-center justify-center">
              <History className="w-8 h-8 text-slate-600 mb-2" />
              <h4 className="text-sm font-bold text-white">No Matching Audit Records Found</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-md">
                Try loosening your search terms or filter criteria. New auto-dispatch decisions will appear here in real time.
              </p>
              <button
                onClick={() => {
                  setAuditSearch('');
                  setAuditSeverityFilter('ALL');
                  setAuditStatusFilter('ALL');
                }}
                className="mt-3 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold rounded-lg border border-slate-700"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredAuditTrail.map((audit) => {
                const isExpanded = expandedAuditIds.has(audit.id);

                return (
                  <div
                    key={audit.id}
                    className="p-4 bg-[#090D16] border border-slate-800 hover:border-slate-700/80 rounded-xl flex flex-col transition-all"
                  >
                    {/* Header: Audit ID, Timestamp, Incident Tag, Severity & Status */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
                      <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
                        <span className="font-bold text-cyan-400">{audit.id}</span>
                        <span className="text-slate-500">·</span>
                        <span className="text-slate-400">{audit.timestamp}</span>
                        <span className="text-slate-500">·</span>
                        <span className="font-semibold text-white">{audit.incidentId}</span>
                        <span className="text-slate-500">({audit.incidentCode})</span>

                        {/* Severity */}
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            audit.severity === 'CRITICAL'
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : audit.severity === 'ELEVATED'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          }`}
                        >
                          {audit.severity}
                        </span>

                        {/* Operator Status */}
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            audit.operatorStatus === 'AUTO_APPROVED'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : audit.operatorStatus === 'MANUAL_OVERRIDE'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                          }`}
                        >
                          {audit.operatorStatus.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-slate-400">
                          Priority Score:{' '}
                          <span
                            className={
                              audit.priorityScore >= 90
                                ? 'text-red-400 font-bold'
                                : audit.priorityScore >= 70
                                ? 'text-amber-400 font-bold'
                                : 'text-cyan-400 font-bold'
                            }
                          >
                            {audit.priorityScore}/100
                          </span>
                        </span>

                        <button
                          onClick={() => handleCopyAuditRecord(audit)}
                          className="text-slate-400 hover:text-cyan-300 p-1 hover:bg-slate-800 rounded transition-colors"
                          title="Copy Full CAD Audit Record"
                        >
                          {copiedAuditId === audit.id ? (
                            <span className="text-[10px] text-emerald-400 font-mono">Copied!</span>
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Incident Title & Allocation Summary */}
                    <div className="py-2.5">
                      <div className="flex items-start gap-2">
                        <div className="mt-0.5">{getCategoryIcon(audit.category)}</div>
                        <div className="flex-1">
                          <h4 className="text-sm font-bold text-white leading-tight">
                            {audit.incidentTitle}
                          </h4>
                          <div className="text-xs text-slate-400 font-mono mt-0.5 flex items-center gap-2 flex-wrap">
                            <span>Assigned Unit: <strong className="text-white">{audit.assignedUnit}</strong></span>
                            <span>·</span>
                            <span>Origin Hub: <strong className="text-slate-200">{audit.originFacility}</strong></span>
                            <span>·</span>
                            <span>Transit: <strong className="text-emerald-400">{audit.distanceKm} km (~{audit.etaMinutes} mins ETA)</strong></span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* AI Reasoning Callout Box */}
                    <div className="p-3 bg-slate-900/90 border border-cyan-500/30 rounded-lg mb-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300 mb-1">
                        <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                        <span>AI Decision Reasoning & Multi-Objective Logic:</span>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed font-sans">
                        {audit.aiReasoning}
                      </p>
                    </div>

                    {/* Expandable Technical Deep-Dive: Scoring Breakdown & Alternatives Rejected */}
                    {isExpanded && (
                      <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg mb-2 flex flex-col gap-3 animate-fade-in text-xs">
                        {/* Numerical Metrics Evaluated */}
                        <div>
                          <div className="text-[10px] font-mono uppercase text-slate-400 font-bold mb-1.5 flex items-center gap-1.5">
                            <Scale className="w-3 h-3 text-cyan-400" />
                            <span>Evaluation Metrics & Solver Weights</span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
                            <div className="p-2 bg-slate-900/80 rounded border border-slate-800">
                              <span className="text-slate-400 block text-[10px]">Severity Multiplier</span>
                              <span className="text-white font-bold">{audit.metricsEvaluated.severityMultiplier}x Multiplier</span>
                            </div>
                            <div className="p-2 bg-slate-900/80 rounded border border-slate-800">
                              <span className="text-slate-400 block text-[10px]">Proximity Score</span>
                              <span className="text-cyan-300 font-bold">{audit.metricsEvaluated.proximityScore} / 100</span>
                            </div>
                            <div className="p-2 bg-slate-900/80 rounded border border-slate-800">
                              <span className="text-slate-400 block text-[10px]">Specialty Apparatus</span>
                              <span className="text-emerald-400 font-bold">
                                {audit.metricsEvaluated.specialtyMatch ? 'Verified Fit' : 'General Reserve'}
                              </span>
                            </div>
                            <div className="p-2 bg-slate-900/80 rounded border border-slate-800">
                              <span className="text-slate-400 block text-[10px]">Roadway Condition</span>
                              <span className="text-amber-300 font-bold">Monitored</span>
                            </div>
                          </div>
                        </div>

                        {/* Rejected Alternatives Section */}
                        {audit.rejectedAlternatives.length > 0 && (
                          <div>
                            <div className="text-[10px] font-mono uppercase text-slate-400 font-bold mb-1.5 flex items-center gap-1.5">
                              <ShieldAlert className="w-3 h-3 text-amber-400" />
                              <span>Alternative Candidate Hubs Evaluated & Bypassed:</span>
                            </div>
                            <div className="flex flex-col gap-1.5">
                              {audit.rejectedAlternatives.map((alt, altIdx) => (
                                <div
                                  key={altIdx}
                                  className="p-2 bg-slate-900/60 rounded border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]"
                                >
                                  <div>
                                    <strong className="text-white">{alt.facilityName}</strong>
                                    <span className="text-slate-400 ml-2 font-mono">
                                      ({alt.distanceKm} km · ~{alt.etaMinutes} mins)
                                    </span>
                                  </div>
                                  <div className="text-slate-300 font-sans italic text-right sm:max-w-md">
                                    {alt.rejectionReason}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Card Footer: Expand/Collapse & Locate Link */}
                    <div className="flex items-center justify-between pt-1">
                      <button
                        onClick={() => toggleAuditExpanded(audit.id)}
                        className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            <span>Hide Technical Solver Breakdown</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            <span>Inspect Technical Scoring & Alternative Rejections</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => {
                          const target = incidents.find((i) => i.id === audit.incidentId);
                          if (target) setSelectedIncident(target);
                          setActiveTab('live-map');
                        }}
                        className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Locate on Map</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. FACILITIES INVENTORY & PRE-POSITIONING TAB */}
      {/* ============================================================== */}
      {activeSubTab === 'facilities' && (
        <div className="flex flex-col gap-4">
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

          {/* Embedded Recharts 24h Trend Chart */}
          <ResourceDemandForecastChart />

          {/* Pre-Positioning Optimizer Header */}
          <div className="p-3 bg-[#090D16] border border-slate-800 rounded-xl flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Simplex Macro Resource Pre-Positioning</h3>
              <p className="text-xs text-slate-400">
                Reallocate water tankers, mobile generator pods, and emergency medics to mitigate sector deficits.
              </p>
            </div>
            <button
              onClick={handleRunOptimization}
              disabled={optimizing}
              className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{optimizing ? 'Calculating Solver...' : 'Optimize Pre-Positioning'}</span>
            </button>
          </div>

          {/* Optimization Recommendation Results (When calculated) */}
          {optimizationResult && (
            <div className="p-4 bg-slate-900 border border-cyan-500/40 rounded-xl shadow-2xl animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-cyan-400" />
                    <h3 className="font-bold text-white text-sm">
                      Recommended Sector Pre-Positioning Plan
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
                {['ALL', 'Cooling Center', 'Emergency Shelter', 'Drinking Water Point', 'Medical Support'].map(
                  (cat) => (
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
                  )
                )}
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
                              <span className="text-slate-400">
                                {fac.currentOccupancy} / {fac.totalCapacity}
                              </span>
                              <span className="font-bold text-white">{percent}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${
                                  percent >= 90
                                    ? 'bg-red-500'
                                    : percent >= 75
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-500'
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
      )}
    </div>
  );
};
