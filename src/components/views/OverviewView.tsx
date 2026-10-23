import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { GISMap } from '../gis/GISMap';
import { DigitalTwin3D } from '../gis/DigitalTwin3D';
import { GeospatialHeatmapView } from '../gis/GeospatialHeatmapView';
import { HISTORICAL_CLUSTERS } from '../../data/historicalHeatmapData';
import { HistoricalIncidentCluster } from '../../types';
import {
  Flame,
  Droplets,
  HeartPulse,
  AlertTriangle,
  Radio,
  Clock,
  Wind,
  Navigation,
  Sparkles,
  Shield,
  Layers,
  ChevronRight,
  Users,
  MapPin,
  Activity,
  Sliders,
  Trees,
  TrendingUp,
  BarChart3,
  Eye,
  Box,
} from 'lucide-react';

export const OverviewView: React.FC = () => {
  const {
    incidents,
    selectedIncident,
    setSelectedIncident,
    sectors,
    setSelectedSector,
    weather,
    is3DMode,
    setIs3DMode,
    setIsExplainModalOpen,
    setActiveTab,
  } = useApp();

  // Mode state: 'live-operations' (standard CAD stream & 2D/3D map) vs 'geospatial-heatmap' (historical incident clusters & vulnerability metrics)
  const [overviewMode, setOverviewMode] = useState<'live-operations' | 'geospatial-heatmap'>('live-operations');
  const [selectedClusterId, setSelectedClusterId] = useState<string>('HC-DOWNTOWN-CORE');

  const selectedCluster = HISTORICAL_CLUSTERS.find((c) => c.id === selectedClusterId) || HISTORICAL_CLUSTERS[0];

  const handleSelectCluster = (cluster: HistoricalIncidentCluster) => {
    setSelectedClusterId(cluster.id);
    const sector = sectors.find((s) => s.id === cluster.sectorId);
    if (sector) {
      setSelectedSector(sector);
    }
  };

  // City-wide vulnerability aggregates
  const totalMetroVulnerablePop = HISTORICAL_CLUSTERS.reduce((acc, c) => acc + c.vulnerablePopulation, 0);
  const avgSviScore = +(HISTORICAL_CLUSTERS.reduce((acc, c) => acc + c.sviScore, 0) / HISTORICAL_CLUSTERS.length).toFixed(2);
  const total30dIncidents = HISTORICAL_CLUSTERS.reduce((acc, c) => acc + c.incidentCount30d, 0);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-3 gap-2.5 bg-[#080C14]">
      {/* Top Tactical Command Strip & Geospatial Heatmap Mode Switcher */}
      <div className="bg-[#090D16] border border-slate-800 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
            <span className="font-bold text-white text-xs tracking-wide">LIFE-LINE Situational Command</span>
          </div>
          <span className="text-slate-600 hidden sm:inline">|</span>
          <span className="text-slate-400 font-mono text-[11px] hidden sm:inline">Calgary Downtown Basin EPSG:4326</span>
        </div>

        {/* Core Visualization Mode Switcher Buttons */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center bg-slate-900/90 p-1 rounded-lg border border-slate-800 text-xs font-mono">
            <button
              onClick={() => setOverviewMode('live-operations')}
              className={`px-3 py-1 rounded-md font-semibold text-xs flex items-center gap-1.5 transition-all ${
                overviewMode === 'live-operations'
                  ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40 shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-cyan-400" />
              <span>Live CAD Operations</span>
            </button>

            <button
              onClick={() => setOverviewMode('geospatial-heatmap')}
              className={`px-3 py-1 rounded-md font-semibold text-xs flex items-center gap-1.5 transition-all ${
                overviewMode === 'geospatial-heatmap'
                  ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white font-bold shadow-lg shadow-red-500/20 ring-1 ring-red-400/50'
                  : 'text-slate-400 hover:text-amber-300'
              }`}
              title="View Historical Incident Clusters & Population Vulnerability Metrics Heatmap"
            >
              <Flame className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>Geospatial Heatmap: Clusters & Vulnerability</span>
              <span className="px-1.5 py-0.2 rounded bg-white/20 text-white font-mono text-[9px] font-bold">
                NEW
              </span>
            </button>
          </div>

          {/* Quick 3D Toggle (when in Live Operations) */}
          {overviewMode === 'live-operations' && (
            <button
              onClick={() => setIs3DMode(!is3DMode)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                is3DMode
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md font-bold'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{is3DMode ? '3D Digital Twin' : '2D Vector'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 3-Column Content Body */}
      <div className="flex-1 flex flex-col xl:flex-row h-full overflow-hidden gap-3">
        {/* Left Column: Contextual based on overviewMode */}
        <div className="w-full xl:w-72 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col shrink-0 overflow-hidden">
          {overviewMode === 'geospatial-heatmap' ? (
            /* Heatmap Mode: Ranked Hotspot Clusters (Historical Incident Density + SVI Demographics) */
            <>
              <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-400 animate-pulse" />
                  <div>
                    <span className="font-bold text-white text-xs block">Top Risk Hotspots</span>
                    <span className="text-[10px] text-slate-400 font-mono">Ranked by Composite Vulnerability</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/30">
                  {HISTORICAL_CLUSTERS.length} Zones
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {HISTORICAL_CLUSTERS.map((cluster, idx) => {
                  const isSelected = selectedClusterId === cluster.id;
                  const isCrit = cluster.severityRating === 'CRITICAL';
                  const isHigh = cluster.severityRating === 'HIGH';

                  return (
                    <div
                      key={cluster.id}
                      onClick={() => handleSelectCluster(cluster)}
                      className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-slate-800/90 border-amber-500 shadow-md ring-1 ring-amber-500/30'
                          : 'bg-slate-900/60 hover:bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold font-mono ${
                              idx === 0
                                ? 'bg-red-500 text-white'
                                : idx === 1
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-700 text-slate-300'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <span className="font-bold text-white text-[11px] truncate max-w-[140px]">
                            {cluster.name.split('&')[0].trim()}
                          </span>
                        </div>
                        <span
                          className={`font-mono text-[10px] font-bold px-1.5 py-0.2 rounded ${
                            isCrit
                              ? 'bg-red-500/20 text-red-400'
                              : isHigh
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-cyan-500/20 text-cyan-400'
                          }`}
                        >
                          {cluster.compositeVulnerabilityScore}/100
                        </span>
                      </div>

                      <div className="text-slate-400 text-[10px] line-clamp-1">{cluster.primaryCategory}</div>

                      <div className="grid grid-cols-2 gap-1.5 mt-2 pt-1.5 border-t border-slate-800/80 text-[10px] font-mono">
                        <div>
                          <span className="text-slate-500">30d Incidents: </span>
                          <span className="text-white font-bold">{cluster.incidentCount30d}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">SVI Score: </span>
                          <span className="text-rose-400 font-bold">{cluster.sviScore.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Vuln Pop: </span>
                          <span className="text-amber-300 font-bold">{(cluster.vulnerablePopulation / 1000).toFixed(1)}k</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Density: </span>
                          <span className="text-cyan-300 font-bold">{cluster.densityCallsPerKm2}/km²</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-2 border-t border-slate-800 text-center">
                <button
                  onClick={() => setActiveTab('vulnerability')}
                  className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded text-xs font-semibold flex items-center justify-center gap-1 transition-colors font-mono"
                >
                  <span>Open Full Vulnerability Engine</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            /* Live Operations Mode: Standard CAD Active Incidents Stream */
            <>
              <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-red-500 animate-pulse" />
                  <span className="font-bold text-white text-xs">Active Incidents Queue</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-red-600/20 text-red-400 font-mono text-[10px] font-bold border border-red-500/30">
                  {incidents.length}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {incidents.map((inc) => {
                  const isSelected = selectedIncident?.id === inc.id;

                  return (
                    <div
                      key={inc.id}
                      onClick={() => setSelectedIncident(inc)}
                      className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-slate-800/90 border-cyan-500 shadow-md'
                          : 'bg-slate-900/60 hover:bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          {inc.category.includes('Heat') ? (
                            <Flame className="w-3.5 h-3.5 text-red-400" />
                          ) : inc.category.includes('Flood') ? (
                            <Droplets className="w-3.5 h-3.5 text-blue-400" />
                          ) : inc.category.includes('Power') ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          ) : (
                            <HeartPulse className="w-3.5 h-3.5 text-cyan-400" />
                          )}
                          <span className="font-bold text-white text-[11px] truncate max-w-[130px]">{inc.category}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono">{inc.reportedAt}</span>
                      </div>

                      <div className="text-slate-300 font-medium text-[11px] line-clamp-1">{inc.title}</div>
                      <div className="text-slate-400 text-[10px] mt-1 font-mono truncate">{inc.address}</div>

                      <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-800/80 text-[10px] font-mono">
                        <span
                          className={`px-1.5 py-0.2 rounded font-semibold ${
                            inc.status === 'ON_SCENE'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : inc.status === 'DISPATCHED'
                              ? 'bg-cyan-500/20 text-cyan-400'
                              : 'bg-amber-500/20 text-amber-400'
                          }`}
                        >
                          {inc.status}
                        </span>
                        <span className="text-slate-400">{inc.assignedUnit || 'No unit assigned'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-2 border-t border-slate-800 text-center">
                <button
                  onClick={() => setActiveTab('incidents')}
                  className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                >
                  <span>View Full CAD Dispatch Log</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Central Map Canvas: Switchable between Geospatial Heatmap View and Standard GIS Map */}
        <div className="flex-1 flex flex-col min-h-[460px] h-full relative">
          {overviewMode === 'geospatial-heatmap' ? (
            <GeospatialHeatmapView
              onSelectCluster={handleSelectCluster}
              selectedClusterId={selectedClusterId}
            />
          ) : (
            <div className="relative w-full h-full">
              {is3DMode ? <DigitalTwin3D /> : <GISMap />}

              {/* In-Map Floating Heatmap Launch Badge */}
              <div className="absolute top-3 left-3 z-10">
                <button
                  onClick={() => setOverviewMode('geospatial-heatmap')}
                  className="px-3 py-1.5 rounded-lg bg-[#090D16]/90 hover:bg-[#090D16] border border-amber-500/60 text-amber-300 hover:text-white font-semibold text-xs flex items-center gap-2 shadow-xl backdrop-blur-md transition-all group"
                >
                  <Flame className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform animate-pulse" />
                  <span>Switch to Geospatial Heatmap</span>
                  <span className="px-1.5 py-0.2 bg-amber-500/20 text-amber-200 rounded text-[9px] font-mono">
                    Clusters & SVI
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Weather Intelligence + Demographics/Fleet Status */}
        <div className="w-full xl:w-72 flex flex-col gap-3 shrink-0 overflow-y-auto">
          {overviewMode === 'geospatial-heatmap' ? (
            /* Heatmap Mode: Demographics Vulnerability & Historical Cluster Analytics */
            <>
              {/* Vulnerability Intelligence Card */}
              <div className="bg-[#090D16] border border-slate-800 rounded-xl p-3 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                  <span className="font-bold text-white text-xs">Population Vulnerability Metrics</span>
                  <span className="font-mono text-[10px] text-rose-400">Census & SVI Live</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>Total Vuln Pop</span>
                      <Users className="w-3 h-3 text-amber-400" />
                    </div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      {totalMetroVulnerablePop.toLocaleString()}
                    </div>
                    <span className="text-[9px] text-amber-400 font-mono">High Risk Residents</span>
                  </div>

                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>Metro Avg SVI</span>
                      <Shield className="w-3 h-3 text-rose-400" />
                    </div>
                    <div className="font-mono font-bold text-rose-400 text-sm mt-0.5">
                      {avgSviScore}
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono">Social Vulnerability</span>
                  </div>

                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>Elderly Ratio</span>
                      <HeartPulse className="w-3 h-3 text-cyan-400" />
                    </div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      21.0%
                    </div>
                    <span className="text-[9px] text-cyan-400 font-mono">Age 65+ Population</span>
                  </div>

                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>Canopy Deficit</span>
                      <Trees className="w-3 h-3 text-emerald-400" />
                    </div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      69%
                    </div>
                    <span className="text-[9px] text-amber-400 font-mono">Urban Shade Gap</span>
                  </div>
                </div>
              </div>

              {/* Historical Cluster Breakdown Card */}
              <div className="bg-[#090D16] border border-slate-800 rounded-xl p-3 text-xs flex-1">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                  <span className="font-bold text-white text-xs">Historical Incident Clusters</span>
                  <span className="font-mono text-[10px] text-cyan-400">{total30dIncidents} CAD Records</span>
                </div>

                <div className="space-y-2 font-mono text-[11px]">
                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white text-[11px]">Heat Collapse Corridor</span>
                      <span className="text-red-400 font-bold">142 Calls</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-red-500 h-full rounded-full" style={{ width: '48%' }} />
                    </div>
                    <div className="text-[9px] text-slate-400 mt-1">Downtown 7th Ave SW & Transit concourse</div>
                  </div>

                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white text-[11px]">Riverbed Submersion Basin</span>
                      <span className="text-blue-400 font-bold">114 Calls</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-blue-500 h-full rounded-full" style={{ width: '38%' }} />
                    </div>
                    <div className="text-[9px] text-slate-400 mt-1">Bow River Trail 4th St Underpass entrapment</div>
                  </div>

                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white text-[11px]">Industrial Grid Overheat</span>
                      <span className="text-amber-400 font-bold">74 Calls</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full" style={{ width: '25%' }} />
                    </div>
                    <div className="text-[9px] text-slate-400 mt-1">East Substation transformer & asphalt yard</div>
                  </div>
                </div>

                {/* AI Geospatial Directive Box */}
                <div className="mt-3 p-2.5 bg-slate-900/90 border border-amber-500/30 rounded-lg">
                  <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-xs mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Equity & Vulnerability Directive</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Overlapping incident density and elderly demographic concentration indicate Downtown 7th Ave SW and Bow River Basin require prioritized cooling bus and water extraction pre-staging.
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => setIsExplainModalOpen(true)}
                      className="flex-1 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded text-[11px] transition-all font-mono"
                    >
                      Audit Demographic Model
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Live Operations Mode: Standard Weather & Emergency Fleet Status */
            <>
              {/* Weather & Hazard Intelligence Card */}
              <div className="bg-[#090D16] border border-slate-800 rounded-xl p-3 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                  <span className="font-bold text-white text-xs">Weather & Hazard Signals</span>
                  <span className="font-mono text-[10px] text-cyan-400">Open-Meteo Live</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>Rainfall</span>
                      <Droplets className="w-3 h-3 text-blue-400" />
                    </div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      {weather?.current.precipitation ?? 12.5} mm/hr
                    </div>
                    <span className="text-[9px] text-amber-400 font-mono">Storm Cell in 23m</span>
                  </div>

                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>Flood Risk</span>
                      <Shield className="w-3 h-3 text-red-400" />
                    </div>
                    <div className="font-mono font-bold text-red-400 text-sm mt-0.5">Level 2</div>
                    <span className="text-[9px] text-red-400 font-mono">Bow River Rising</span>
                  </div>

                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>Heat Index</span>
                      <Flame className="w-3 h-3 text-red-400" />
                    </div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      {weather?.current.temp ?? 34}°C
                    </div>
                    <span className="text-[9px] text-red-400 font-mono">Peak Forecast 37°C</span>
                  </div>

                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>Wind Gust</span>
                      <Wind className="w-3 h-3 text-cyan-400" />
                    </div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      {weather?.current.windSpeed ?? 24} km/h
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono">WNW Gusting</span>
                  </div>
                </div>
              </div>

              {/* Responders Deployment Quick Status */}
              <div className="bg-[#090D16] border border-slate-800 rounded-xl p-3 text-xs flex-1">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                  <span className="font-bold text-white text-xs">Emergency Fleet Status</span>
                  <span className="font-mono text-[10px] text-emerald-400">3 Avail · 5 Deployed</span>
                </div>

                <div className="space-y-2 font-mono text-[11px]">
                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white">RESCUE-04 / Medic-02</span>
                      <div className="text-[10px] text-slate-400">Downtown 7th Ave SW</div>
                    </div>
                    <span className="px-1.5 py-0.5 bg-cyan-500/20 text-cyan-300 rounded text-[9px] font-bold">
                      EN ROUTE (3m)
                    </span>
                  </div>

                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white">HAZMAT-01 / Police Unit 14</span>
                      <div className="text-[10px] text-slate-400">Riverbed Underpass</div>
                    </div>
                    <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[9px] font-bold">
                      ON SCENE
                    </span>
                  </div>

                  <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white">Tanker-05 (10,000L Water)</span>
                      <div className="text-[10px] text-slate-400">Centre St Corridor</div>
                    </div>
                    <span className="px-1.5 py-0.5 bg-cyan-500/20 text-cyan-300 rounded text-[9px] font-bold">
                      DISPATCHED
                    </span>
                  </div>
                </div>

                {/* AI Immediate Recommendation Box */}
                <div className="mt-3 p-2.5 bg-slate-900/90 border border-cyan-500/30 rounded-lg">
                  <div className="flex items-center gap-1.5 text-cyan-400 font-semibold text-xs mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI Operational Directive</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Recommend pre-positioning 2 auxiliary cooling fans at Memorial High School to absorb Downtown overflow
                    evacuees before 14:00 peak heat.
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => setIsExplainModalOpen(true)}
                      className="flex-1 py-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded text-[11px] transition-all"
                    >
                      Audit Evidence
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
