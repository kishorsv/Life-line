import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SectorData, Facility, Incident } from '../../types';
import {
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Thermometer,
  Droplets,
  AlertTriangle,
  Building2,
  PhoneCall,
  Navigation,
  Shield,
  Box,
  MapPin,
  ExternalLink,
} from 'lucide-react';

export const GISMap: React.FC = () => {
  const {
    sectors,
    facilities,
    incidents,
    selectedSector,
    setSelectedSector,
    selectedFacility,
    setSelectedFacility,
    selectedIncident,
    setSelectedIncident,
    is3DMode,
    setIs3DMode,
    setIsExplainModalOpen,
  } = useApp();

  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Map layer toggles
  const [showHeatLayer, setShowHeatLayer] = useState(true);
  const [showFloodLayer, setShowFloodLayer] = useState(true);
  const [showRoadClosures, setShowRoadClosures] = useState(true);
  const [showFacilities, setShowFacilities] = useState(true);
  const [showIncidents, setShowIncidents] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showLayersDropdown, setShowLayersDropdown] = useState(false);

  // Geographic bounds conversion for Calgary downtown region
  // Lat: 50.98 to 51.08 (~10km), Lng: -114.16 to -113.98 (~12km)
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

  // Color generator for heat risk grid (inspired by Calgary reference)
  const getHeatFillColor = (heatRisk: number) => {
    if (heatRisk >= 85) return 'rgba(239, 68, 68, 0.45)'; // Crimson critical
    if (heatRisk >= 70) return 'rgba(249, 115, 22, 0.38)'; // Orange severe
    if (heatRisk >= 50) return 'rgba(234, 179, 8, 0.32)'; // Amber elevated
    if (heatRisk >= 35) return 'rgba(6, 182, 212, 0.28)'; // Cyan moderate
    return 'rgba(16, 185, 129, 0.22)'; // Emerald low
  };

  const getHeatStrokeColor = (heatRisk: number) => {
    if (heatRisk >= 85) return '#EF4444';
    if (heatRisk >= 70) return '#F97316';
    if (heatRisk >= 50) return '#EAB308';
    if (heatRisk >= 35) return '#06B6D4';
    return '#10B981';
  };

  return (
    <div className="relative w-full h-full min-h-[500px] flex-1 bg-[#090D16] border border-slate-800/80 rounded-xl overflow-hidden select-none">
      {/* Tactical Top HUD info */}
      <div className="absolute top-3 left-4 z-20 flex items-center gap-2 text-xs">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/90 border border-slate-700/80 rounded-lg text-slate-300 shadow-lg backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
          <span className="font-semibold text-white">GIS Tactical Engine</span>
          <span className="text-slate-500">|</span>
          <span className="font-mono text-[11px] text-cyan-300">CALGARY-EPSG:4326</span>
          <span className="text-slate-500">|</span>
          <span className="font-mono text-slate-400">51.0447°N, 114.0719°W</span>
        </div>

        {selectedSector && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-900/90 border border-cyan-500/30 rounded-lg text-xs text-white shadow-lg">
            <span className="text-slate-400">Inspecting:</span>
            <span className="font-semibold text-cyan-300">{selectedSector.name}</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                selectedSector.category === 'Critical'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : selectedSector.category === 'Elevated'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}
            >
              {selectedSector.riskScore} RISK
            </span>
          </div>
        )}
      </div>

      {/* Tactical Controls Dock (Top Right) */}
      <div className="absolute top-3 right-4 z-20 flex items-center gap-2">
        {/* 3D Digital Twin Switcher */}
        <button
          onClick={() => setIs3DMode(!is3DMode)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border shadow-lg transition-all ${
            is3DMode
              ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-semibold'
              : 'bg-slate-900/90 text-slate-300 hover:text-white border-slate-700/80 hover:border-slate-600'
          }`}
          title="Toggle Three.js 3D Procedural Digital Twin View"
        >
          <Box className="w-3.5 h-3.5" />
          <span>{is3DMode ? '2D Vector' : '3D Twin'}</span>
        </button>

        {/* Layer Controls Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowLayersDropdown(!showLayersDropdown)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border shadow-lg transition-all ${
              showLayersDropdown
                ? 'bg-slate-800 text-white border-cyan-500'
                : 'bg-slate-900/90 text-slate-300 hover:text-white border-slate-700/80'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>Layers</span>
          </button>

          {showLayersDropdown && (
            <div className="absolute right-0 mt-2 w-56 p-3 bg-slate-900/95 border border-slate-700 rounded-xl shadow-2xl backdrop-blur-md z-30 space-y-2.5 text-xs text-slate-300">
              <div className="font-semibold text-white text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5">
                Active Tactical Layers
              </div>

              <label className="flex items-center justify-between cursor-pointer hover:text-white">
                <span className="flex items-center gap-2">
                  <Thermometer className="w-3.5 h-3.5 text-red-400" />
                  <span>Heat Island Grid (UHI)</span>
                </span>
                <input
                  type="checkbox"
                  checked={showHeatLayer}
                  onChange={(e) => setShowHeatLayer(e.target.checked)}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer hover:text-white">
                <span className="flex items-center gap-2">
                  <Droplets className="w-3.5 h-3.5 text-blue-400" />
                  <span>River Flood Plain</span>
                </span>
                <input
                  type="checkbox"
                  checked={showFloodLayer}
                  onChange={(e) => setShowFloodLayer(e.target.checked)}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer hover:text-white">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span>Road Closures & Bridges</span>
                </span>
                <input
                  type="checkbox"
                  checked={showRoadClosures}
                  onChange={(e) => setShowRoadClosures(e.target.checked)}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer hover:text-white">
                <span className="flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Emergency Facilities</span>
                </span>
                <input
                  type="checkbox"
                  checked={showFacilities}
                  onChange={(e) => setShowFacilities(e.target.checked)}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer hover:text-white">
                <span className="flex items-center gap-2">
                  <PhoneCall className="w-3.5 h-3.5 text-red-400" />
                  <span>Active CAD Incidents</span>
                </span>
                <input
                  type="checkbox"
                  checked={showIncidents}
                  onChange={(e) => setShowIncidents(e.target.checked)}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer hover:text-white">
                <span className="flex items-center gap-2">
                  <Navigation className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Dispatch Corridors</span>
                </span>
                <input
                  type="checkbox"
                  checked={showRoutes}
                  onChange={(e) => setShowRoutes(e.target.checked)}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                />
              </label>
            </div>
          )}
        </div>

        {/* Map Zoom Controls */}
        <div className="flex items-center bg-slate-900/90 border border-slate-700/80 rounded-lg p-0.5 shadow-lg">
          <button
            onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.2))}
            className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.2))}
            className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={resetView}
            className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded"
            title="Reset Map Bounds"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* SVG GIS Canvas */}
      <div
        className="w-full h-full cursor-grab active:cursor-grabbing overflow-hidden"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        <svg
          viewBox={`0 0 ${mapWidth} ${mapHeight}`}
          className="w-full h-full object-cover transition-transform duration-75"
          style={{
            transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomLevel})`,
            transformOrigin: 'center center',
          }}
        >
          <defs>
            {/* Tactical Grid Pattern */}
            <pattern id="tactical-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
              <circle cx="20" cy="20" r="0.75" fill="rgba(56,189,248,0.2)" />
            </pattern>

            {/* River Flow Gradient */}
            <linearGradient id="river-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.75" />
              <stop offset="50%" stopColor="#0369a1" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#075985" stopOpacity="0.7" />
            </linearGradient>

            {/* Flood Inundation Gradient */}
            <radialGradient id="flood-gradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.5" />
              <stop offset="70%" stopColor="#0284c7" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0.0" />
            </radialGradient>
          </defs>

          {/* Background Map Canvas */}
          <rect width={mapWidth} height={mapHeight} fill="#0B101D" />
          <rect width={mapWidth} height={mapHeight} fill="url(#tactical-grid)" />

          {/* Urban Road Network Vectors */}
          <g stroke="rgba(148, 163, 184, 0.16)" strokeWidth="1.5" fill="none">
            {/* Crowchild Trail */}
            <path d="M 180,0 Q 220,260 260,580" strokeWidth="2.5" stroke="rgba(148,163,184,0.22)" />
            {/* Deerfoot Trail Highway */}
            <path d="M 720,0 Q 750,290 730,580" strokeWidth="3" stroke="rgba(56,189,248,0.3)" />
            {/* Bow Trail / Macleod Trail */}
            <path d="M 0,270 Q 420,290 960,310" strokeWidth="2.5" stroke="rgba(148,163,184,0.25)" />
            <path d="M 480,0 L 490,580" strokeWidth="2" stroke="rgba(148,163,184,0.2)" />
            {/* Downtown Grid Matrix Lines */}
            <path d="M 380,180 L 590,180 M 380,210 L 590,210 M 380,240 L 590,240 M 380,270 L 590,270 M 380,300 L 590,300" />
            <path d="M 410,160 L 410,320 M 440,160 L 440,320 M 470,160 L 470,320 M 500,160 L 500,320 M 530,160 L 530,320 M 560,160 L 560,320" />
          </g>

          {/* Bow River Geographic Water Body */}
          <path
            d="M 120,40 Q 290,140 430,190 T 620,260 T 780,230 T 960,250 L 960,285 Q 780,260 620,290 T 430,225 T 290,175 T 120,70 Z"
            fill="url(#river-gradient)"
            stroke="#38bdf8"
            strokeWidth="0.75"
          />

          {/* Flood Inundation Zones (when active) */}
          {showFloodLayer && (
            <g className="transition-opacity duration-300">
              <ellipse cx="440" cy="220" rx="140" ry="65" fill="url(#flood-gradient)" />
              <ellipse cx="600" cy="280" rx="110" ry="50" fill="url(#flood-gradient)" />
              {/* Flood warning label */}
              <text x="360" y="160" fill="#38bdf8" fontSize="10" fontFamily="monospace" fontWeight="600">
                FLOOD RISK LEVEL 2 — CREST +1.8M
              </text>
            </g>
          )}

          {/* Sector Boundary Polygons & Heat Risk Mesh (inspired by Calgary Heat Island screenshot) */}
          {showHeatLayer &&
            sectors.map((sec) => {
              const isSelected = selectedSector?.id === sec.id;
              // Map sector polygon points
              const pathData = sec.polygon
                .map((pt, idx) => {
                  const projected = projectCoords(pt[0], pt[1]);
                  return `${idx === 0 ? 'M' : 'L'} ${projected.x},${projected.y}`;
                })
                .join(' ') + ' Z';

              const center = projectCoords(sec.lat, sec.lng);

              return (
                <g key={sec.id} className="cursor-pointer" onClick={() => setSelectedSector(sec)}>
                  {/* Heat Polygon */}
                  <path
                    d={pathData}
                    fill={getHeatFillColor(sec.heatRisk)}
                    stroke={isSelected ? '#38bdf8' : getHeatStrokeColor(sec.heatRisk)}
                    strokeWidth={isSelected ? 2.5 : 1.2}
                    strokeDasharray={sec.category === 'Critical' ? '4 2' : 'none'}
                    className="transition-all hover:opacity-90"
                  />

                  {/* Calgary-style Hex / Grid Tile Overlays inside Downtown */}
                  {sec.id === 'SEC-DOWNTOWN' && (
                    <g opacity="0.7">
                      {[-20, 0, 20, 40].map((dx) =>
                        [-20, 0, 20, 40].map((dy) => (
                          <rect
                            key={`grid-${dx}-${dy}`}
                            x={center.x + dx - 8}
                            y={center.y + dy - 8}
                            width="16"
                            height="16"
                            fill="rgba(239, 68, 68, 0.4)"
                            stroke="rgba(239, 68, 68, 0.8)"
                            strokeWidth="0.75"
                          />
                        ))
                      )}
                    </g>
                  )}

                  {/* Sector Title & Metrics Badge */}
                  <g transform={`translate(${center.x - 55}, ${center.y - 18})`}>
                    <rect
                      width="110"
                      height="36"
                      rx="6"
                      fill="#0F172A"
                      stroke={isSelected ? '#38bdf8' : 'rgba(255,255,255,0.15)'}
                      strokeWidth={isSelected ? 1.5 : 1}
                      filter="drop-shadow(0 2px 6px rgba(0,0,0,0.6))"
                    />
                    <text x="8" y="14" fill="#F8FAFC" fontSize="10" fontWeight="600">
                      {sec.name.split('/')[0].trim()}
                    </text>
                    <text x="8" y="28" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                      LST: <tspan fill={sec.heatRisk >= 75 ? '#F87171' : '#38BDF8'}>{sec.lst}°C</tspan> | R:{sec.riskScore}
                    </text>
                  </g>
                </g>
              );
            })}

          {/* Road Closures & Bridge Out Overlays (inspired by reference map) */}
          {showRoadClosures && (
            <g>
              {/* Bridge Out #1 at 4th St NW */}
              <g transform="translate(420, 195)">
                <rect x="-16" y="-8" width="32" height="16" rx="3" fill="#B91C1C" stroke="#EF4444" strokeWidth="1" />
                <text x="0" y="4" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="bold">
                  ✕ CLOSED
                </text>
                <text x="0" y="18" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontFamily="monospace">
                  Bridge Out (Water 0.9m)
                </text>
              </g>

              {/* Road Flooded #2 */}
              <g transform="translate(580, 275)">
                <rect x="-14" y="-8" width="28" height="16" rx="3" fill="#D97706" stroke="#F59E0B" strokeWidth="1" />
                <text x="0" y="4" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">
                  ⚠ DETOUR
                </text>
              </g>

              {/* Detour Route Vector Line */}
              {showRoutes && (
                <path
                  d="M 390,260 Q 450,330 520,310 T 630,340"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  strokeDasharray="6 3"
                  className="animate-pulse"
                />
              )}
            </g>
          )}

          {/* Emergency Facility Network Markers */}
          {showFacilities &&
            facilities.map((fac) => {
              const pos = projectCoords(fac.lat, fac.lng);
              const isSelected = selectedFacility?.id === fac.id;
              const isAtCapacity = fac.status === 'At Capacity';

              return (
                <g
                  key={fac.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  className="cursor-pointer group"
                  onClick={() => setSelectedFacility(fac)}
                >
                  {/* Outer Radar Ring */}
                  {isSelected && (
                    <circle r="16" fill="none" stroke="#38BDF8" strokeWidth="1.5" className="animate-ping" opacity="0.6" />
                  )}

                  {/* Marker Base Shape */}
                  <circle
                    r={isSelected ? 10 : 8}
                    fill={isAtCapacity ? '#EF4444' : fac.type === 'Cooling Center' ? '#06B6D4' : '#10B981'}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    filter="drop-shadow(0 2px 4px rgba(0,0,0,0.5))"
                  />

                  {/* Icon Letter */}
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="8"
                    fontWeight="bold"
                    fontFamily="sans-serif"
                  >
                    {fac.type === 'Cooling Center' ? 'C' : fac.type === 'Drinking Water Point' ? 'W' : 'S'}
                  </text>

                  {/* Marker Hover Label */}
                  <g className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" transform="translate(12, -10)">
                    <rect width="130" height="24" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1" />
                    <text x="6" y="15" fill="#FFFFFF" fontSize="9" fontWeight="500">
                      {fac.name.substring(0, 20)}...
                    </text>
                  </g>
                </g>
              );
            })}

          {/* Active Incidents Markers with CAD Pin (inspired by Prepared / CrisisOps screenshots) */}
          {showIncidents &&
            incidents.map((inc) => {
              const pos = projectCoords(inc.lat, inc.lng);
              const isSelected = selectedIncident?.id === inc.id;

              return (
                <g
                  key={inc.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  className="cursor-pointer group"
                  onClick={() => setSelectedIncident(inc)}
                >
                  {/* Pulsing Beacon for Critical Incidents */}
                  {inc.severity === 'CRITICAL' && (
                    <circle r="18" fill="rgba(239, 68, 68, 0.3)" className="animate-ping-subtle" />
                  )}

                  {/* Outer Tactical Pin */}
                  <polygon
                    points="0,-12 9,3 0,11 -9,3"
                    fill={inc.severity === 'CRITICAL' ? '#DC2626' : '#D97706'}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    filter="drop-shadow(0 2px 6px rgba(0,0,0,0.8))"
                  />

                  <circle r="3" fill="#FFFFFF" />

                  {/* Hover or selected mini card */}
                  {(isSelected || inc.id === 'INC-922') && (
                    <g transform="translate(-80, -56)" className="pointer-events-none">
                      <rect
                        width="160"
                        height="44"
                        rx="6"
                        fill="#0F172A"
                        stroke={inc.severity === 'CRITICAL' ? '#EF4444' : '#F59E0B'}
                        strokeWidth="1.5"
                        filter="drop-shadow(0 4px 10px rgba(0,0,0,0.8))"
                      />
                      <text x="8" y="15" fill="#EF4444" fontSize="9" fontWeight="bold" fontFamily="monospace">
                        {inc.code} · {inc.category}
                      </text>
                      <text x="8" y="28" fill="#F8FAFC" fontSize="9" fontWeight="500">
                        {inc.title.substring(0, 24)}...
                      </text>
                      <text x="8" y="38" fill="#94A3B8" fontSize="8" fontFamily="monospace">
                        {inc.assignedUnit || 'Triage Pending'} · ETA: {inc.etaMinutes ?? 4}m
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
        </svg>
      </div>

      {/* Map Legend (Bottom Left - Clean & Collapsible) */}
      <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-3 px-3 py-2 bg-slate-900/90 border border-slate-800 rounded-lg text-xs text-slate-300 backdrop-blur-md shadow-lg">
        <span className="font-semibold text-white text-[11px]">GIS Legend:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-red-500/80 border border-red-400"></span>
          <span className="text-[11px]">Critical Heat/Flood</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/80 border border-amber-400"></span>
          <span className="text-[11px]">Elevated</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
          <span className="text-[11px]">Cooling Center</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
          <span className="text-[11px]">Emergency Shelter</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 text-red-400 font-bold">✕</span>
          <span className="text-[11px]">Road Blocked</span>
        </div>
      </div>

      {/* Selected Entity Quick Action Bar (Bottom Right) */}
      {(selectedSector || selectedFacility || selectedIncident) && (
        <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
          <button
            onClick={() => setIsExplainModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs rounded-lg shadow-xl transition-all"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>AI Risk Audit</span>
          </button>
        </div>
      )}
    </div>
  );
};
