import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  HISTORICAL_CLUSTERS,
  HISTORICAL_INCIDENT_POINTS,
} from '../../data/historicalHeatmapData';
import {
  HistoricalIncidentCluster,
  HeatmapVisualizationMode,
  HeatmapTimeRange,
  HeatmapCategoryFilter,
} from '../../types';
import {
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Flame,
  Droplets,
  HeartPulse,
  AlertTriangle,
  Users,
  Building,
  Trees,
  Clock,
  Shield,
  Activity,
  Sliders,
  Eye,
  Sparkles,
  ChevronRight,
  Info,
  MapPin,
  X,
  Compass,
} from 'lucide-react';

interface GeospatialHeatmapViewProps {
  onSelectCluster?: (cluster: HistoricalIncidentCluster) => void;
  selectedClusterId?: string | null;
}

export const GeospatialHeatmapView: React.FC<GeospatialHeatmapViewProps> = ({
  onSelectCluster,
  selectedClusterId: externalSelectedClusterId,
}) => {
  const { sectors, setSelectedSector } = useApp();

  // Heatmap interactive state
  const [visMode, setVisMode] = useState<HeatmapVisualizationMode>('composite');
  const [timeRange, setTimeRange] = useState<HeatmapTimeRange>('7d');
  const [categoryFilter, setCategoryFilter] = useState<HeatmapCategoryFilter>('ALL');
  const [incidentWeight, setIncidentWeight] = useState<number>(55); // 0 - 100 (balance between incidents and vulnerability)
  const [heatmapOpacity, setHeatmapOpacity] = useState<number>(85); // 20 - 100%
  const [showClusterCentroids, setShowClusterCentroids] = useState<boolean>(true);
  const [showVulnerabilityLabels, setShowVulnerabilityLabels] = useState<boolean>(true);
  const [internalSelectedClusterId, setInternalSelectedClusterId] = useState<string | null>('HC-DOWNTOWN-CORE');

  // Zoom & Pan state
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showControlsDrawer, setShowControlsDrawer] = useState<boolean>(true);

  const activeClusterId = externalSelectedClusterId !== undefined ? externalSelectedClusterId : internalSelectedClusterId;
  const activeCluster = useMemo(() => {
    return HISTORICAL_CLUSTERS.find((c) => c.id === activeClusterId) || HISTORICAL_CLUSTERS[0];
  }, [activeClusterId]);

  const handleClusterClick = (cluster: HistoricalIncidentCluster) => {
    setInternalSelectedClusterId(cluster.id);
    if (onSelectCluster) {
      onSelectCluster(cluster);
    }
    const matchingSector = sectors.find((s) => s.id === cluster.sectorId);
    if (matchingSector) {
      setSelectedSector(matchingSector);
    }
  };

  // Geospatial projection (Calgary downtown region EPSG:4326)
  const mapWidth = 960;
  const mapHeight = 580;

  const projectCoords = (lat: number, lng: number) => {
    const minLat = 50.965;
    const maxLat = 51.095;
    const minLng = -114.185;
    const maxLng = -113.985;

    const x = ((lng - minLng) / (maxLng - minLng)) * mapWidth;
    const y = ((maxLat - lat) / (maxLat - minLat)) * mapHeight;
    return { x, y };
  };

  // Pan and drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const resetView = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  // Filter incident points by timeframe and category
  const filteredIncidentPoints = useMemo(() => {
    return HISTORICAL_INCIDENT_POINTS.filter((pt) => {
      // Timeframe filter
      if (timeRange === '24h' && pt.timeframe !== '24h') return false;
      if (timeRange === '7d' && pt.timeframe === '30d') return false;

      // Category filter
      if (categoryFilter === 'HEAT' && !pt.category.includes('Heat')) return false;
      if (categoryFilter === 'FLOOD' && !pt.category.includes('Flood')) return false;
      if (categoryFilter === 'INFRASTRUCTURE' && !pt.category.includes('Power') && !pt.category.includes('Water')) return false;
      if (categoryFilter === 'MEDICAL' && !pt.category.includes('Medical') && !pt.category.includes('Distress')) return false;

      return true;
    });
  }, [timeRange, categoryFilter]);

  // Color generator for vulnerability choropleth
  const getSectorVulnerabilityFill = (cluster: HistoricalIncidentCluster | undefined, sectorRisk: number) => {
    const compositeScore = cluster ? cluster.compositeVulnerabilityScore : sectorRisk;
    const svi = cluster ? cluster.sviScore : sectorRisk / 100;

    if (visMode === 'incident-clusters') {
      // Subtle background mesh in incident-only mode
      return 'rgba(15, 23, 42, 0.45)';
    }

    if (visMode === 'vulnerability-metrics') {
      // Direct demographic & SVI choropleth
      if (svi >= 0.8) return 'rgba(239, 68, 68, 0.42)'; // Critical SVI Red
      if (svi >= 0.65) return 'rgba(249, 115, 22, 0.36)'; // Elevated Orange
      if (svi >= 0.45) return 'rgba(234, 179, 8, 0.28)'; // Moderate Amber
      return 'rgba(6, 182, 212, 0.20)'; // Low Cyan
    }

    // Composite mode: Blended according to incidentWeight vs vulnerabilityWeight
    const vulnWeight = (100 - incidentWeight) / 100;
    const incWeight = incidentWeight / 100;
    const combinedMetric = (compositeScore * vulnWeight) + (sectorRisk * incWeight);

    if (combinedMetric >= 75) return 'rgba(225, 29, 72, 0.45)'; // Critical magenta-red
    if (combinedMetric >= 60) return 'rgba(234, 88, 12, 0.38)'; // High orange
    if (combinedMetric >= 40) return 'rgba(202, 138, 4, 0.28)'; // Moderate amber
    return 'rgba(13, 148, 136, 0.22)'; // Resilient teal
  };

  const getSectorVulnerabilityStroke = (cluster: HistoricalIncidentCluster | undefined) => {
    if (!cluster) return '#334155';
    if (cluster.compositeVulnerabilityScore >= 80) return '#ef4444';
    if (cluster.compositeVulnerabilityScore >= 65) return '#f97316';
    if (cluster.compositeVulnerabilityScore >= 45) return '#eab308';
    return '#06b6d4';
  };

  return (
    <div className="relative w-full h-full bg-[#080C14] rounded-xl overflow-hidden border border-slate-800 flex flex-col select-none">
      {/* Top Interactive Controls Toolbar */}
      <div className="p-2.5 bg-[#090D16]/95 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 z-20 backdrop-blur-md">
        {/* Mode Selector */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setVisMode('composite')}
            className={`px-2.5 py-1 rounded font-semibold text-[11px] flex items-center gap-1.5 transition-all ${
              visMode === 'composite'
                ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Composite blend of incident clusters and demographic vulnerability"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Composite Multi-Hazard</span>
          </button>

          <button
            onClick={() => setVisMode('incident-clusters')}
            className={`px-2.5 py-1 rounded font-semibold text-[11px] flex items-center gap-1.5 transition-all ${
              visMode === 'incident-clusters'
                ? 'bg-amber-500 text-slate-950 shadow-sm font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Historical incident density heatmap (CAD calls)"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Incident Clusters Density</span>
          </button>

          <button
            onClick={() => setVisMode('vulnerability-metrics')}
            className={`px-2.5 py-1 rounded font-semibold text-[11px] flex items-center gap-1.5 transition-all ${
              visMode === 'vulnerability-metrics'
                ? 'bg-rose-500 text-white shadow-sm font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Social Vulnerability Index (SVI), Elderly density, and Canopy deficit"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Population Vulnerability (SVI)</span>
          </button>
        </div>

        {/* Timeframe Filters */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800 text-[11px] font-mono">
          <Clock className="w-3 h-3 text-slate-400 ml-1" />
          {(['24h', '7d', '30d'] as HeatmapTimeRange[]).map((t) => (
            <button
              key={t}
              onClick={() => setTimeRange(t)}
              className={`px-2 py-0.5 rounded font-semibold transition-all ${
                timeRange === t
                  ? 'bg-slate-700 text-cyan-300 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t === '24h' ? 'Last 24h' : t === '7d' ? 'Past 7d' : '30d Peak'}
            </button>
          ))}
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800 text-[11px]">
          <button
            onClick={() => setCategoryFilter('ALL')}
            className={`px-2 py-0.5 rounded font-mono transition-all ${
              categoryFilter === 'ALL' ? 'bg-cyan-600/30 text-cyan-300 font-bold border border-cyan-500/40' : 'text-slate-400'
            }`}
          >
            All Hazards
          </button>
          <button
            onClick={() => setCategoryFilter('HEAT')}
            className={`px-2 py-0.5 rounded font-mono transition-all flex items-center gap-1 ${
              categoryFilter === 'HEAT' ? 'bg-red-600/30 text-red-300 font-bold border border-red-500/40' : 'text-slate-400'
            }`}
          >
            <Flame className="w-3 h-3 text-red-400" />
            Heat
          </button>
          <button
            onClick={() => setCategoryFilter('FLOOD')}
            className={`px-2 py-0.5 rounded font-mono transition-all flex items-center gap-1 ${
              categoryFilter === 'FLOOD' ? 'bg-blue-600/30 text-blue-300 font-bold border border-blue-500/40' : 'text-slate-400'
            }`}
          >
            <Droplets className="w-3 h-3 text-blue-400" />
            Flood
          </button>
          <button
            onClick={() => setCategoryFilter('MEDICAL')}
            className={`px-2 py-0.5 rounded font-mono transition-all flex items-center gap-1 ${
              categoryFilter === 'MEDICAL' ? 'bg-emerald-600/30 text-emerald-300 font-bold border border-emerald-500/40' : 'text-slate-400'
            }`}
          >
            <HeartPulse className="w-3 h-3 text-emerald-400" />
            Elder/Medical
          </button>
        </div>

        {/* Drawer Toggle */}
        <button
          onClick={() => setShowControlsDrawer(!showControlsDrawer)}
          className={`px-2 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-all ${
            showControlsDrawer
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
          }`}
          title="Toggle Heatmap Tuning & Inspection Drawer"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Layer Tuning</span>
        </button>
      </div>

      {/* Main Map Viewport */}
      <div
        className="relative flex-1 w-full h-full cursor-grab active:cursor-grabbing overflow-hidden"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <svg
          viewBox={`0 0 ${mapWidth} ${mapHeight}`}
          className="w-full h-full select-none"
          style={{
            transform: `scale(${zoomLevel}) translate(${panOffset.x / zoomLevel}px, ${panOffset.y / zoomLevel}px)`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.15s ease-out',
          }}
        >
          <defs>
            {/* Heat Density Radial Gradients with multi-stop falloff */}
            <radialGradient id="heatDensityGradientCritical" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.95" />
              <stop offset="25%" stopColor="#f97316" stopOpacity="0.80" />
              <stop offset="55%" stopColor="#eab308" stopOpacity="0.55" />
              <stop offset="80%" stopColor="#06b6d4" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
            </radialGradient>

            <radialGradient id="heatDensityGradientFlood" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.95" />
              <stop offset="30%" stopColor="#06b6d4" stopOpacity="0.80" />
              <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.50" />
              <stop offset="85%" stopColor="#0284c7" stopOpacity="0.20" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.0" />
            </radialGradient>

            <radialGradient id="heatDensityGradientElder" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ec4899" stopOpacity="0.95" />
              <stop offset="30%" stopColor="#a855f7" stopOpacity="0.75" />
              <stop offset="65%" stopColor="#8b5cf6" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
            </radialGradient>

            {/* Composite Heat Pulse Gradient */}
            <radialGradient id="clusterPulseGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.6" />
              <stop offset="60%" stopColor="#f43f5e" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
            </radialGradient>

            {/* Gaussian Blur Filter for authentic GIS Kernel Density Smoothing */}
            <filter id="gisHeatmapBlur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="18" result="blur" />
              <feColorMatrix
                type="matrix"
                values="1 0 0 0 0
                        0 1 0 0 0
                        0 0 1 0 0
                        0 0 0 1.25 0"
              />
            </filter>

            {/* Cross-hatch stipple pattern for high elderly concentration */}
            <pattern id="vulnerabilityHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#f43f5e" strokeWidth="1.2" strokeOpacity="0.35" />
            </pattern>

            {/* Dense grid pattern */}
            <pattern id="tacticalGridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" strokeOpacity="0.6" />
            </pattern>
          </defs>

          {/* Tactical Basemap Grid */}
          <rect width={mapWidth} height={mapHeight} fill="#060911" />
          <rect width={mapWidth} height={mapHeight} fill="url(#tacticalGridPattern)" />

          {/* River Vectors (Bow River & Elbow River) */}
          <g id="river-corridor" opacity="0.6">
            <path
              d="M 0,220 Q 220,230 380,260 T 560,250 T 780,280 T 960,330"
              fill="none"
              stroke="#0284c7"
              strokeWidth="24"
              strokeLinecap="round"
              strokeOpacity="0.4"
            />
            <path
              d="M 0,220 Q 220,230 380,260 T 560,250 T 780,280 T 960,330"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="10"
              strokeLinecap="round"
              strokeOpacity="0.8"
            />
            {/* Elbow River tributary */}
            <path
              d="M 520,580 Q 510,440 540,360 T 560,250"
              fill="none"
              stroke="#0284c7"
              strokeWidth="12"
              strokeLinecap="round"
              strokeOpacity="0.45"
            />
            <path
              d="M 520,580 Q 510,440 540,360 T 560,250"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="5"
              strokeLinecap="round"
              strokeOpacity="0.75"
            />
          </g>

          {/* Major Road Arterials */}
          <g id="road-network" opacity="0.4">
            <line x1="420" y1="0" x2="420" y2="580" stroke="#334155" strokeWidth="3" strokeDasharray="6,4" />
            <line x1="680" y1="0" x2="680" y2="580" stroke="#334155" strokeWidth="3" strokeDasharray="6,4" />
            <line x1="0" y1="380" x2="960" y2="380" stroke="#334155" strokeWidth="3" strokeDasharray="6,4" />
            <line x1="0" y1="180" x2="960" y2="180" stroke="#334155" strokeWidth="2.5" strokeDasharray="4,4" />
          </g>

          {/* 1. SECTOR VULNERABILITY CHOROPLETH POLYGONS */}
          <g id="vulnerability-polygons" style={{ opacity: heatmapOpacity / 100 }}>
            {sectors.map((sector) => {
              const cluster = HISTORICAL_CLUSTERS.find((c) => c.sectorId === sector.id);
              const pathData = sector.polygon
                .map((coord, idx) => {
                  const pt = projectCoords(coord[0], coord[1]);
                  return `${idx === 0 ? 'M' : 'L'} ${pt.x},${pt.y}`;
                })
                .join(' ') + ' Z';

              const isSelected = activeCluster?.sectorId === sector.id;
              const fill = getSectorVulnerabilityFill(cluster, sector.riskScore);
              const stroke = getSectorVulnerabilityStroke(cluster);

              return (
                <g key={sector.id} className="transition-all cursor-pointer">
                  <path
                    d={pathData}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isSelected ? 3 : 1.5}
                    strokeDasharray={isSelected ? 'none' : '4,2'}
                    className="hover:fill-opacity-90 transition-all"
                    onClick={() => {
                      if (cluster) handleClusterClick(cluster);
                    }}
                  />

                  {/* Cross-hatch demographic overlay for high elder concentration (age > 20%) */}
                  {cluster && cluster.elderlyPercentage >= 20 && (
                    <path
                      d={pathData}
                      fill="url(#vulnerabilityHatch)"
                      pointerEvents="none"
                      opacity="0.75"
                    />
                  )}

                  {/* Sector Vulnerability Key Metric Labels */}
                  {showVulnerabilityLabels && (
                    <g pointerEvents="none">
                      {(() => {
                        const center = projectCoords(sector.lat, sector.lng);
                        return (
                          <g transform={`translate(${center.x}, ${center.y - 15})`}>
                            {/* Sector Name Pill */}
                            <rect
                              x="-65"
                              y="-12"
                              width="130"
                              height="22"
                              rx="4"
                              fill="#090d16"
                              fillOpacity="0.85"
                              stroke={stroke}
                              strokeWidth="1"
                            />
                            <text
                              x="0"
                              y="3"
                              textAnchor="middle"
                              fill="#ffffff"
                              fontSize="10"
                              fontWeight="bold"
                              fontFamily="monospace"
                            >
                              {sector.name.split('/')[0].trim()}
                            </text>

                            {/* Vulnerability Metrics Badge */}
                            {cluster && (
                              <g transform="translate(0, 22)">
                                <rect
                                  x="-72"
                                  y="-8"
                                  width="144"
                                  height="18"
                                  rx="3"
                                  fill="#0f172a"
                                  fillOpacity="0.9"
                                  stroke="#334155"
                                  strokeWidth="0.8"
                                />
                                <text
                                  x="0"
                                  y="5"
                                  textAnchor="middle"
                                  fill="#38bdf8"
                                  fontSize="8.5"
                                  fontWeight="600"
                                  fontFamily="monospace"
                                >
                                  SVI: {cluster.sviScore.toFixed(2)} · Vuln Pop: {(cluster.vulnerablePopulation / 1000).toFixed(1)}k ({cluster.elderlyPercentage}% 65+)
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })()}
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {/* 2. HISTORICAL INCIDENT DENSITY HEATMAP LAYER (SVG Kernel Gradients with Gaussian Blur) */}
          {(visMode === 'composite' || visMode === 'incident-clusters') && (
            <g
              id="incident-density-heatmap-layer"
              filter="url(#gisHeatmapBlur)"
              style={{
                opacity: (heatmapOpacity / 100) * (visMode === 'composite' ? incidentWeight / 100 : 1.0),
              }}
              pointerEvents="none"
            >
              {filteredIncidentPoints.map((point) => {
                const { x, y } = projectCoords(point.lat, point.lng);
                const isFlood = point.category.includes('Flood');
                const isElder = point.category.includes('Distress') || point.category.includes('Medical');
                const gradientId = isFlood
                  ? 'url(#heatDensityGradientFlood)'
                  : isElder
                  ? 'url(#heatDensityGradientElder)'
                  : 'url(#heatDensityGradientCritical)';

                const radius = point.weight * 54 + (timeRange === '30d' ? 18 : 8);

                return (
                  <circle
                    key={point.id}
                    cx={x}
                    cy={y}
                    r={radius}
                    fill={gradientId}
                  />
                );
              })}
            </g>
          )}

          {/* 3. CLUSTER CENTROIDS & INTERACTIVE TACTICAL CALLOUTS */}
          {showClusterCentroids && (
            <g id="cluster-centroids" z-index="30">
              {HISTORICAL_CLUSTERS.map((cluster) => {
                const { x, y } = projectCoords(cluster.lat, cluster.lng);
                const isSelected = activeCluster?.id === cluster.id;
                const incidentCount =
                  timeRange === '24h'
                    ? cluster.incidentCount24h
                    : timeRange === '7d'
                    ? cluster.incidentCount7d
                    : cluster.incidentCount30d;

                const isCrit = cluster.severityRating === 'CRITICAL';
                const isHigh = cluster.severityRating === 'HIGH';

                return (
                  <g
                    key={cluster.id}
                    transform={`translate(${x}, ${y})`}
                    className="cursor-pointer group"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClusterClick(cluster);
                    }}
                  >
                    {/* Pulsing Heat Halo for Selected Cluster */}
                    {isSelected && (
                      <circle
                        r="36"
                        fill="none"
                        stroke="#f43f5e"
                        strokeWidth="2"
                        strokeDasharray="4,3"
                        className="animate-spin-slow opacity-80"
                      />
                    )}

                    {/* Outer Cluster Density Ring */}
                    <circle
                      r={isSelected ? 26 : 20}
                      fill={isCrit ? '#ef4444' : isHigh ? '#f97316' : '#eab308'}
                      fillOpacity={isSelected ? 0.35 : 0.22}
                      stroke={isCrit ? '#ef4444' : isHigh ? '#f97316' : '#eab308'}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                      className="transition-all duration-200 group-hover:scale-110"
                    />

                    {/* Core Centroid Pin */}
                    <circle
                      r={isSelected ? 9 : 7}
                      fill={isCrit ? '#ef4444' : isHigh ? '#f97316' : '#06b6d4'}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />

                    {/* Interactive Cluster Metric Badge */}
                    <g transform="translate(0, -28)">
                      <rect
                        x="-50"
                        y="-12"
                        width="100"
                        height="22"
                        rx="11"
                        fill="#090d16"
                        stroke={isSelected ? '#38bdf8' : isCrit ? '#ef4444' : '#64748b'}
                        strokeWidth={isSelected ? 2 : 1}
                        fillOpacity="0.95"
                        filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.6))"
                      />
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        fill={isSelected ? '#38bdf8' : '#ffffff'}
                        fontSize="9.5"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {incidentCount} CAD Calls · {cluster.densityCallsPerKm2} /km²
                      </text>
                    </g>
                  </g>
                );
              })}
            </g>
          )}
        </svg>

        {/* Map Control Buttons (Zoom, Pan Reset, Layer Centroid Toggle) */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-20">
          <button
            onClick={() => setZoomLevel((z) => Math.min(3, +(z + 0.25).toFixed(2)))}
            className="w-8 h-8 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center shadow-lg transition-all"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
            className="w-8 h-8 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center shadow-lg transition-all"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={resetView}
            className="w-8 h-8 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center shadow-lg transition-all"
            title="Reset Pan & Zoom"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowClusterCentroids(!showClusterCentroids)}
            className={`w-8 h-8 rounded-lg border flex items-center justify-center shadow-lg transition-all ${
              showClusterCentroids
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/60'
                : 'bg-slate-900/90 text-slate-500 border-slate-700'
            }`}
            title="Toggle Cluster Centroid Badges"
          >
            <MapPin className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowVulnerabilityLabels(!showVulnerabilityLabels)}
            className={`w-8 h-8 rounded-lg border flex items-center justify-center shadow-lg transition-all ${
              showVulnerabilityLabels
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/60'
                : 'bg-slate-900/90 text-slate-500 border-slate-700'
            }`}
            title="Toggle Sector Vulnerability Metric Badges"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Tactical Legend Box */}
        <div className="absolute bottom-3 left-3 bg-[#090D16]/95 border border-slate-800 p-2.5 rounded-xl text-[11px] shadow-xl backdrop-blur-md z-20 max-w-[280px]">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 mb-1.5 font-mono text-[10px] text-slate-400">
            <span className="font-bold text-white uppercase tracking-wider">Geospatial Heatmap Legend</span>
            <span className="text-cyan-400 font-bold">{visMode.toUpperCase()}</span>
          </div>

          {/* Density Heat Gradient */}
          <div className="space-y-1.5">
            <div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                <span>Low Risk / Baseline</span>
                <span>Critical Hotspot Density</span>
              </div>
              <div className="h-2 rounded-full w-full bg-gradient-to-r from-teal-500 via-amber-400 to-rose-600 shadow-inner" />
            </div>

            {/* Symbols */}
            <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-slate-300 pt-1 font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
                <span className="truncate">CAD Cluster (Centroid)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 border border-rose-400 bg-rose-500/30 shrink-0" />
                <span className="truncate">SVI Demographic Zone</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-blue-500 rounded-xs shrink-0" />
                <span className="truncate">Flash Flood Basin</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-pink-500/60 rounded-xs shrink-0" />
                <span className="truncate">Elderly &gt;20% Hatch</span>
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible Layer Tuning Drawer */}
        {showControlsDrawer && (
          <div className="absolute top-3 left-3 bg-[#090D16]/95 border border-slate-800 p-3 rounded-xl shadow-2xl backdrop-blur-md z-20 w-72 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2.5">
              <div className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-bold text-white text-xs">Heatmap Weights & Tuning</span>
              </div>
              <button
                onClick={() => setShowControlsDrawer(false)}
                className="text-slate-400 hover:text-white p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3 font-mono text-[11px]">
              {/* Blending Weight Slider (Incidents vs Vulnerability) */}
              <div>
                <div className="flex items-center justify-between text-slate-300 mb-1">
                  <span>Incident vs Vulnerability Weight</span>
                  <span className="text-cyan-400 font-bold">{incidentWeight}% / {100 - incidentWeight}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={incidentWeight}
                  onChange={(e) => setIncidentWeight(Number(e.target.value))}
                  className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-500 mt-0.5">
                  <span>100% Vulnerability</span>
                  <span>50/50 Blend</span>
                  <span>100% Incidents</span>
                </div>
              </div>

              {/* Heatmap Layer Opacity */}
              <div>
                <div className="flex items-center justify-between text-slate-300 mb-1">
                  <span>Layer Opacity / Transparency</span>
                  <span className="text-amber-400 font-bold">{heatmapOpacity}%</span>
                </div>
                <input
                  type="range"
                  min="25"
                  max="100"
                  value={heatmapOpacity}
                  onChange={(e) => setHeatmapOpacity(Number(e.target.value))}
                  className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Quick Preset Buttons */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-1 text-[10px]">
                <button
                  onClick={() => {
                    setVisMode('composite');
                    setIncidentWeight(50);
                    setTimeRange('7d');
                  }}
                  className="flex-1 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-700 font-semibold text-center"
                >
                  Balanced Multi-Risk
                </button>
                <button
                  onClick={() => {
                    setVisMode('vulnerability-metrics');
                    setIncidentWeight(15);
                  }}
                  className="flex-1 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-700 font-semibold text-center"
                >
                  Elder Priority
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Selected Hotspot Detailed Inspector Card (Bottom Right Floating) */}
        {activeCluster && (
          <div className="absolute bottom-3 right-3 bg-[#090D16]/95 border border-slate-800 p-3 rounded-xl shadow-2xl backdrop-blur-md z-20 w-80 text-xs">
            <div className="flex items-start justify-between pb-2 border-b border-slate-800 mb-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${
                      activeCluster.severityRating === 'CRITICAL'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {activeCluster.severityRating} CLUSTER
                  </span>
                  <span className="text-slate-400 text-[10px] font-mono">{activeCluster.sectorId}</span>
                </div>
                <h4 className="font-bold text-white text-xs mt-1 leading-snug">{activeCluster.name}</h4>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[10px] text-slate-400 font-mono">Comp. Risk</div>
                <div className="text-base font-bold font-mono text-red-400">
                  {activeCluster.compositeVulnerabilityScore}
                  <span className="text-[10px] text-slate-500 font-normal">/100</span>
                </div>
              </div>
            </div>

            {/* Metrics Breakdown Grid */}
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px] mb-2.5">
              <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>CAD Incidents</span>
                  <Activity className="w-3 h-3 text-red-400" />
                </div>
                <div className="font-bold text-white text-sm mt-0.5">
                  {timeRange === '24h'
                    ? activeCluster.incidentCount24h
                    : timeRange === '7d'
                    ? activeCluster.incidentCount7d
                    : activeCluster.incidentCount30d}
                  <span className="text-[10px] text-slate-400 font-normal ml-1">({timeRange})</span>
                </div>
                <div className="text-[9px] text-cyan-400">{activeCluster.densityCallsPerKm2} calls / km²</div>
              </div>

              <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>SVI Vulnerability</span>
                  <Users className="w-3 h-3 text-rose-400" />
                </div>
                <div className="font-bold text-rose-400 text-sm mt-0.5">
                  {activeCluster.sviScore.toFixed(2)}
                  <span className="text-[10px] text-slate-400 font-normal ml-1">/ 1.0</span>
                </div>
                <div className="text-[9px] text-slate-400">
                  {activeCluster.elderlyPercentage}% Seniors (&gt;65)
                </div>
              </div>

              <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Vulnerable Pop</span>
                  <HeartPulse className="w-3 h-3 text-amber-400" />
                </div>
                <div className="font-bold text-white text-sm mt-0.5">
                  {(activeCluster.vulnerablePopulation).toLocaleString()}
                </div>
                <div className="text-[9px] text-amber-400">
                  {activeCluster.mobilityImpairedCount} mobility impaired
                </div>
              </div>

              <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Canopy Deficit</span>
                  <Trees className="w-3 h-3 text-emerald-400" />
                </div>
                <div className="font-bold text-white text-sm mt-0.5">
                  {activeCluster.canopyDeficitPct}%
                </div>
                <div className="text-[9px] text-slate-400">
                  {activeCluster.buildingBlockCoveragePct}% built cover
                </div>
              </div>
            </div>

            {/* Tactical Intervention Directive */}
            <div className="p-2 bg-slate-900/90 border border-cyan-500/30 rounded-lg text-[11px]">
              <div className="flex items-center gap-1 text-cyan-400 font-semibold mb-0.5">
                <Sparkles className="w-3 h-3" />
                <span>Intervention Protocol</span>
              </div>
              <p className="text-slate-300 leading-relaxed text-[10px]">
                {activeCluster.tacticalIntervention}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
