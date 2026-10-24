import React, { useState, useMemo } from 'react';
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
  Navigation,
  MapPin,
  Shield,
  Layers,
  ChevronRight,
  Droplets,
  Flame,
  Check,
  X,
  Sparkles,
} from 'lucide-react';

interface RoadObstruction {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: string;
  severity: 'CRITICAL' | 'ELEVATED' | 'MODERATE';
  waterDepthMeters: number;
  isBlocked: boolean;
  alternateBypassNote: string;
  reportedAt: string;
}

interface CorridorDefinition {
  id: string;
  name: string;
  code: string;
  originName: string;
  originCoords: [number, number]; // [lat, lng]
  destinationName: string;
  destinationCoords: [number, number];
  nominalEtaMins: number;
  obstructionId?: string;
  detourAddedMins: number;
  // Primary path (through normal arterial)
  primaryPathCoords: [number, number][];
  // Detour path (when obstruction is active)
  detourPathCoords: [number, number][];
  turnByTurn: { instruction: string; distanceKm: number; warning?: string }[];
}

interface FleetVehicle {
  id: string;
  name: string;
  category: 'ALS Paramedic' | 'Water Tanker' | 'HAZMAT Unit' | 'High-Water Rescue';
  maxWaterClearanceMeters: number;
  speedMultiplier: number;
  description: string;
}

const FLEET_VEHICLES: FleetVehicle[] = [
  {
    id: 'VEH-MEDIC',
    name: 'RESCUE-04 / Medic-02',
    category: 'ALS Paramedic',
    maxWaterClearanceMeters: 0.35,
    speedMultiplier: 1.15,
    description: 'Rapid paramedic ambulance. Fast transit, but blocked by standing water >0.35m.',
  },
  {
    id: 'VEH-TANKER',
    name: 'Tanker-05 (10,000L Water)',
    category: 'Water Tanker',
    maxWaterClearanceMeters: 0.45,
    speedMultiplier: 0.85,
    description: 'Heavy municipal water carrier. Moderate clearance, requires wide turning corridors.',
  },
  {
    id: 'VEH-HAZMAT',
    name: 'HAZMAT-01 / Heavy Carrier',
    category: 'HAZMAT Unit',
    maxWaterClearanceMeters: 0.50,
    speedMultiplier: 0.90,
    description: 'Heavy decontamination vehicle with chemical barriers. 0.5m water limit.',
  },
  {
    id: 'VEH-AMPHIB',
    name: 'ZODIAC-01 / Unimog Flood Rescue',
    category: 'High-Water Rescue',
    maxWaterClearanceMeters: 1.20,
    speedMultiplier: 0.80,
    description: 'Extreme-terrain flood rescue truck. Can ford water up to 1.2m deep without detour.',
  },
];

const INITIAL_OBSTRUCTIONS: RoadObstruction[] = [
  {
    id: 'OBS-01',
    name: 'Bow River Trail & 4th St NW Bridge Underpass',
    lat: 51.0595,
    lng: -114.0840,
    type: 'Submerged Bridge Underpass',
    severity: 'CRITICAL',
    waterDepthMeters: 0.9,
    isBlocked: true,
    alternateBypassNote: 'Reroute via 14th St NW Bridge Bypass (+19 mins)',
    reportedAt: '24 mins ago',
  },
  {
    id: 'OBS-02',
    name: 'Centre St Underpass & 9th Ave SE',
    lat: 51.0440,
    lng: -114.0625,
    type: 'Stormwater Surcharge Backflow',
    severity: 'ELEVATED',
    waterDepthMeters: 0.4,
    isBlocked: true,
    alternateBypassNote: 'Reroute via Macleod Trail North (+6 mins)',
    reportedAt: '42 mins ago',
  },
  {
    id: 'OBS-03',
    name: '5th Ave & 8th St SW Corridor',
    lat: 51.0490,
    lng: -114.0810,
    type: 'Fallen Tree on Overhead Utility Line',
    severity: 'MODERATE',
    waterDepthMeters: 0.0,
    isBlocked: true,
    alternateBypassNote: 'Use 6th Ave One-Way Bypass (+3 mins)',
    reportedAt: '15 mins ago',
  },
];

const CORRIDORS: CorridorDefinition[] = [
  {
    id: 'COR-01',
    name: 'Riverbed Rapid Evac & Flood Dispatch',
    code: 'CORRIDOR ALPHA',
    originName: 'Eau Claire Potable Water Depot (FAC-04)',
    originCoords: [51.0520, -114.0725],
    destinationName: 'Riverbed Community Pavilion & Evac Hub (FAC-03)',
    destinationCoords: [51.0560, -114.0810],
    nominalEtaMins: 9,
    obstructionId: 'OBS-01',
    detourAddedMins: 19,
    primaryPathCoords: [
      [51.0520, -114.0725],
      [51.0545, -114.0760],
      [51.0595, -114.0840], // passes through 4th St underpass
      [51.0580, -114.0830],
      [51.0560, -114.0810],
    ],
    detourPathCoords: [
      [51.0520, -114.0725],
      [51.0480, -114.0780],
      [51.0510, -114.0980], // detours west via 14th St NW
      [51.0650, -114.0990],
      [51.0610, -114.0850],
      [51.0560, -114.0810],
    ],
    turnByTurn: [
      { instruction: 'Depart Eau Claire Depot heading west on Barclay Parade', distanceKm: 0.4 },
      { instruction: 'Merge onto 4th Ave NW arterial corridor', distanceKm: 1.1 },
      { instruction: 'Approach Bow River Trail & 4th St Underpass', distanceKm: 0.8, warning: 'WATER INUNDATION 0.9M: Standard vehicles must execute 14th St NW detour' },
      { instruction: 'Take 14th St NW high-elevation bridge bypass across Bow River', distanceKm: 2.4 },
      { instruction: 'Turn south onto Riverfront Ave toward Community Pavilion', distanceKm: 0.9 },
      { instruction: 'Arrive at Riverbed Community Pavilion gate', distanceKm: 0.1 },
    ],
  },
  {
    id: 'COR-02',
    name: 'Downtown Heat Relief & Water Resupply',
    code: 'CORRIDOR BRAVO',
    originName: 'Station 01 / Olympic Plaza Hub (FAC-01)',
    originCoords: [51.0458, -114.0592],
    destinationName: 'East Calgary Logistics Hub & Substation (FAC-05)',
    destinationCoords: [51.0310, -114.0210],
    nominalEtaMins: 11,
    obstructionId: 'OBS-02',
    detourAddedMins: 6,
    primaryPathCoords: [
      [51.0458, -114.0592],
      [51.0440, -114.0625], // Centre St underpass
      [51.0390, -114.0480],
      [51.0340, -114.0320],
      [51.0310, -114.0210],
    ],
    detourPathCoords: [
      [51.0458, -114.0592],
      [51.0480, -114.0520],
      [51.0410, -114.0380], // Macleod Trail North bypass
      [51.0350, -114.0280],
      [51.0310, -114.0210],
    ],
    turnByTurn: [
      { instruction: 'Depart Olympic Plaza cooling center heading south on Macleod Trail', distanceKm: 0.6 },
      { instruction: 'Bypass Centre St underpass surcharge via 11th Ave SE arterial', distanceKm: 1.2, warning: 'Stormwater pooling 0.4m on Centre St' },
      { instruction: 'Continue along 12th St SE industrial logistics corridor', distanceKm: 2.1 },
      { instruction: 'Arrive at East Logistics Hub resupply dock', distanceKm: 0.2 },
    ],
  },
  {
    id: 'COR-03',
    name: 'South Medical Surge Transfer Arterial',
    code: 'CORRIDOR CHARLIE',
    originName: 'South Glenmore Regional Medical Center (FAC-06)',
    originCoords: [50.9950, -114.0740],
    destinationName: 'Central Olympic Plaza Civic Cooling Center (FAC-01)',
    destinationCoords: [51.0458, -114.0592],
    nominalEtaMins: 12,
    obstructionId: undefined, // no active blockages on Macleod Trail
    detourAddedMins: 0,
    primaryPathCoords: [
      [50.9950, -114.0740],
      [51.0080, -114.0710],
      [51.0250, -114.0670],
      [51.0380, -114.0630],
      [51.0458, -114.0592],
    ],
    detourPathCoords: [],
    turnByTurn: [
      { instruction: 'Depart South Glenmore Medical Hub onto 14th St SW', distanceKm: 1.0 },
      { instruction: 'Enter Macleod Trail Northbound express corridor', distanceKm: 4.8 },
      { instruction: 'Transit priority lanes active: nominal flow maintained', distanceKm: 2.2 },
      { instruction: 'Arrive at Olympic Plaza Emergency Triage Zone', distanceKm: 0.3 },
    ],
  },
];

export const RouteAccessibilityView: React.FC = () => {
  const [obstructions, setObstructions] = useState<RoadObstruction[]>(INITIAL_OBSTRUCTIONS);
  const [selectedCorridorId, setSelectedCorridorId] = useState<string>('COR-01');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('VEH-MEDIC');
  const [showObstructionOverlay, setShowObstructionOverlay] = useState<boolean>(true);

  const selectedCorridor = useMemo(() => {
    return CORRIDORS.find((c) => c.id === selectedCorridorId) || CORRIDORS[0];
  }, [selectedCorridorId]);

  const selectedVehicle = useMemo(() => {
    return FLEET_VEHICLES.find((v) => v.id === selectedVehicleId) || FLEET_VEHICLES[0];
  }, [selectedVehicleId]);

  // Check if active corridor's obstruction is currently blocking THIS vehicle
  const relevantObstruction = useMemo(() => {
    if (!selectedCorridor.obstructionId) return null;
    return obstructions.find((o) => o.id === selectedCorridor.obstructionId) || null;
  }, [selectedCorridor, obstructions]);

  const isCorridorBlockedForVehicle = useMemo(() => {
    if (!relevantObstruction || !relevantObstruction.isBlocked) return false;
    // Check vehicle clearance threshold
    if (relevantObstruction.waterDepthMeters > 0) {
      return relevantObstruction.waterDepthMeters > selectedVehicle.maxWaterClearanceMeters;
    }
    // Fallen tree blocks all standard vehicles
    return true;
  }, [relevantObstruction, selectedVehicle]);

  // Compute calculated dynamic ETA
  const dynamicEtaMins = useMemo(() => {
    const baseEta = selectedCorridor.nominalEtaMins / selectedVehicle.speedMultiplier;
    if (isCorridorBlockedForVehicle) {
      return Math.round(baseEta + selectedCorridor.detourAddedMins);
    }
    return Math.round(baseEta);
  }, [selectedCorridor, selectedVehicle, isCorridorBlockedForVehicle]);

  // Toggle obstruction status (simulates clearing or reporting a blockage)
  const toggleObstruction = (id: string) => {
    setObstructions((prev) =>
      prev.map((obs) => (obs.id === id ? { ...obs, isBlocked: !obs.isBlocked } : obs))
    );
  };

  // Map coordinates projection for Calgary region (matching GISMap)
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

  // Build SVG path strings from coordinate array
  const createSvgPath = (coords: [number, number][]) => {
    if (!coords || coords.length === 0) return '';
    return coords
      .map((coord, idx) => {
        const pt = projectCoords(coord[0], coord[1]);
        return `${idx === 0 ? 'M' : 'L'} ${pt.x},${pt.y}`;
      })
      .join(' ');
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-3 gap-2.5 bg-[#080C14] text-slate-100 select-none">
      {/* Top Header & Emergency Routing Controls */}
      <div className="bg-[#090D16] border border-slate-800 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
            <h2 className="text-sm font-bold text-white tracking-wide uppercase">
              Emergency Corridors & Dynamic Route Accessibility
            </h2>
            <span className="text-slate-600">·</span>
            <span className="text-[11px] font-mono text-cyan-400">Calgary Met Dispatch Engine</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Real-time arterial obstructions, bridge inundation thresholds, and dynamic fleet dispatch detours.
          </p>
        </div>

        {/* Fleet Vehicle Selector Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 p-1 rounded-lg text-xs font-mono">
          <span className="text-[10px] text-slate-400 px-1 hidden sm:inline">Fleet Vehicle:</span>
          {FLEET_VEHICLES.map((v) => (
            <button
              key={v.id}
              onClick={() => setSelectedVehicleId(v.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                selectedVehicleId === v.id
                  ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
              title={`${v.name}: ${v.description}`}
            >
              {v.name.split('/')[0].trim()}
            </button>
          ))}
        </div>
      </div>

      {/* Main Body: GIS Routing Map (Center) + Corridor Inspection Panel (Right) */}
      <div className="flex-1 flex flex-col xl:flex-row h-full overflow-hidden gap-3">
        {/* Left / Center: Interactive SVG GIS Corridor Map */}
        <div className="flex-1 bg-[#090D16] border border-slate-800 rounded-xl relative overflow-hidden flex flex-col min-h-[420px]">
          {/* Corridor Selection Top Tabs */}
          <div className="p-2 border-b border-slate-800/80 bg-slate-950/60 flex items-center justify-between gap-2 z-20">
            <div className="flex items-center gap-1 overflow-x-auto">
              {CORRIDORS.map((corridor) => (
                <button
                  key={corridor.id}
                  onClick={() => setSelectedCorridorId(corridor.id)}
                  className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-all shrink-0 ${
                    selectedCorridorId === corridor.id
                      ? 'bg-slate-800 text-cyan-300 border border-cyan-500/50 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  {corridor.code}: {corridor.name.split('&')[0].trim()}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0 text-xs font-mono">
              <span className="text-slate-500">Calculated ETA:</span>
              <span
                className={`font-bold px-2 py-0.5 rounded ${
                  isCorridorBlockedForVehicle
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {dynamicEtaMins} mins {isCorridorBlockedForVehicle && `(+${selectedCorridor.detourAddedMins}m Detour)`}
              </span>
            </div>
          </div>

          {/* SVG Map Canvas */}
          <div className="relative flex-1 w-full h-full">
            <svg viewBox={`0 0 ${mapWidth} ${mapHeight}`} className="w-full h-full select-none">
              <defs>
                {/* Glow Filter for Active Route */}
                <filter id="routeGlowCyan" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="routeGlowAmber" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                {/* Grid Pattern */}
                <pattern id="routingGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" strokeOpacity="0.45" />
                </pattern>
              </defs>

              {/* Background */}
              <rect width={mapWidth} height={mapHeight} fill="#060911" />
              <rect width={mapWidth} height={mapHeight} fill="url(#routingGrid)" />

              {/* Bow River Vector */}
              <path
                d="M 0,220 Q 220,230 380,260 T 560,250 T 780,280 T 960,330"
                fill="none"
                stroke="#0284c7"
                strokeWidth="22"
                strokeLinecap="round"
                strokeOpacity="0.35"
              />
              <path
                d="M 0,220 Q 220,230 380,260 T 560,250 T 780,280 T 960,330"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="8"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />

              {/* Major Road Arterials */}
              <g opacity="0.3" stroke="#334155" strokeWidth="2.5" strokeDasharray="6,4">
                <line x1="420" y1="0" x2="420" y2="580" />
                <line x1="680" y1="0" x2="680" y2="580" />
                <line x1="0" y1="380" x2="960" y2="380" />
                <line x1="0" y1="180" x2="960" y2="180" />
              </g>

              {/* 1. PRIMARY ROUTE PATH */}
              {isCorridorBlockedForVehicle ? (
                // If blocked, primary route rendered as RED/DASHED indicating impassable section
                <path
                  d={createSvgPath(selectedCorridor.primaryPathCoords)}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="4"
                  strokeDasharray="6,6"
                  opacity="0.65"
                />
              ) : (
                // Clear route: Bright Cyan with glowing flow
                <>
                  <path
                    d={createSvgPath(selectedCorridor.primaryPathCoords)}
                    fill="none"
                    stroke="#06b6d4"
                    strokeWidth="8"
                    opacity="0.3"
                    filter="url(#routeGlowCyan)"
                  />
                  <path
                    d={createSvgPath(selectedCorridor.primaryPathCoords)}
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {/* 2. DETOUR / ALTERNATE ROUTE PATH (Active when blocked) */}
              {isCorridorBlockedForVehicle && selectedCorridor.detourPathCoords.length > 0 && (
                <>
                  <path
                    d={createSvgPath(selectedCorridor.detourPathCoords)}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="9"
                    opacity="0.35"
                    filter="url(#routeGlowAmber)"
                  />
                  <path
                    d={createSvgPath(selectedCorridor.detourPathCoords)}
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="4.5"
                    strokeDasharray="8,5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-pulse"
                  />
                </>
              )}

              {/* 3. ORIGIN & DESTINATION MARKERS */}
              {(() => {
                const originPt = projectCoords(selectedCorridor.originCoords[0], selectedCorridor.originCoords[1]);
                const destPt = projectCoords(selectedCorridor.destinationCoords[0], selectedCorridor.destinationCoords[1]);

                return (
                  <g id="endpoints">
                    {/* Origin Marker */}
                    <g transform={`translate(${originPt.x}, ${originPt.y})`}>
                      <circle r="14" fill="#06b6d4" fillOpacity="0.25" stroke="#06b6d4" strokeWidth="2" />
                      <circle r="6" fill="#06b6d4" stroke="#ffffff" strokeWidth="2" />
                      <g transform="translate(0, -22)">
                        <rect x="-45" y="-10" width="90" height="20" rx="4" fill="#090d16" stroke="#06b6d4" strokeWidth="1" fillOpacity="0.9" />
                        <text x="0" y="3.5" textAnchor="middle" fill="#22d3ee" fontSize="9" fontWeight="bold" fontFamily="monospace">
                          ORIGIN (FAC)
                        </text>
                      </g>
                    </g>

                    {/* Destination Marker */}
                    <g transform={`translate(${destPt.x}, ${destPt.y})`}>
                      <circle r="16" fill="#10b981" fillOpacity="0.25" stroke="#10b981" strokeWidth="2" />
                      <circle r="7" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                      <g transform="translate(0, -24)">
                        <rect x="-55" y="-10" width="110" height="20" rx="4" fill="#090d16" stroke="#10b981" strokeWidth="1" fillOpacity="0.9" />
                        <text x="0" y="3.5" textAnchor="middle" fill="#34d399" fontSize="9" fontWeight="bold" fontFamily="monospace">
                          DESTINATION (HUB)
                        </text>
                      </g>
                    </g>
                  </g>
                );
              })()}

              {/* 4. ROAD HAZARD & OBSTRUCTION PINS (Interactive) */}
              {showObstructionOverlay &&
                obstructions.map((obs) => {
                  const pt = projectCoords(obs.lat, obs.lng);
                  const isCurrentCorridorObstruction = selectedCorridor.obstructionId === obs.id;

                  return (
                    <g
                      key={obs.id}
                      transform={`translate(${pt.x}, ${pt.y})`}
                      className="cursor-pointer group"
                      onClick={() => toggleObstruction(obs.id)}
                    >
                      {/* Pulse Ring for active obstruction */}
                      {obs.isBlocked && (
                        <circle
                          r="22"
                          fill="none"
                          stroke={obs.severity === 'CRITICAL' ? '#ef4444' : '#f59e0b'}
                          strokeWidth="2"
                          strokeDasharray="4,3"
                          className="animate-spin-slow opacity-80"
                        />
                      )}

                      {/* Main Pin */}
                      <circle
                        r="12"
                        fill={obs.isBlocked ? (obs.severity === 'CRITICAL' ? '#ef4444' : '#f59e0b') : '#10b981'}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />

                      {/* Symbol */}
                      <text x="0" y="3.5" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold" fontFamily="monospace">
                        {obs.isBlocked ? '!' : '✓'}
                      </text>

                      {/* Callout Label */}
                      <g transform="translate(0, 24)">
                        <rect
                          x="-60"
                          y="-9"
                          width="120"
                          height="18"
                          rx="3"
                          fill="#090d16"
                          stroke={obs.isBlocked ? '#ef4444' : '#10b981'}
                          strokeWidth="1"
                          fillOpacity="0.95"
                        />
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          fill={obs.isBlocked ? '#fca5a5' : '#86efac'}
                          fontSize="8.5"
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          {obs.isBlocked ? `${obs.type.split(' ')[0]} (${obs.waterDepthMeters > 0 ? obs.waterDepthMeters + 'm' : 'CLOSED'})` : 'CLEARED / PASSABLE'}
                        </text>
                      </g>
                    </g>
                  );
                })}
            </svg>

            {/* Tactical Legend Floating Card */}
            <div className="absolute bottom-3 left-3 bg-[#090D16]/95 border border-slate-800 p-2.5 rounded-xl text-[11px] shadow-xl backdrop-blur-md z-20 font-mono">
              <div className="flex items-center gap-1.5 pb-1 border-b border-slate-800 mb-1.5 text-[10px] text-slate-400 uppercase font-bold">
                <Compass className="w-3.5 h-3.5 text-cyan-400" />
                <span>Corridor Routing Legend</span>
              </div>
              <div className="space-y-1 text-[10px]">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-1 bg-cyan-400 rounded-full" />
                  <span className="text-slate-300">Clear Primary Corridor</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-1 border-t-2 border-dashed border-red-500" />
                  <span className="text-slate-400">Blocked Arterial (Water / Debris)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-1 border-t-2 border-dashed border-amber-400" />
                  <span className="text-amber-300">Active Detour / Bypass Route</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <span className="text-slate-400">Interactive Hazard Pin (Click to toggle)</span>
                </div>
              </div>
            </div>

            {/* Floating Vehicle Capabilities Chip */}
            <div className="absolute top-3 right-3 bg-[#090D16]/95 border border-slate-800 p-2 rounded-xl text-xs shadow-xl backdrop-blur-md z-20 flex items-center gap-2">
              <Truck className="w-4 h-4 text-cyan-400 shrink-0" />
              <div>
                <span className="font-bold text-white text-[11px] block">{selectedVehicle.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  Clearance: <strong className="text-cyan-300">{selectedVehicle.maxWaterClearanceMeters}m water</strong> · Speed: {Math.round(selectedVehicle.speedMultiplier * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Turn-by-Turn Waypoints & Dynamic Clearance Assessment */}
        <div className="w-full xl:w-96 flex flex-col gap-3 shrink-0 overflow-y-auto">
          {/* Active Corridor Card */}
          <div className="bg-[#090D16] border border-slate-800 rounded-xl p-3.5 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2.5">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">{selectedCorridor.code}</span>
                <h3 className="font-bold text-white text-sm">{selectedCorridor.name}</h3>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  isCorridorBlockedForVehicle
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {isCorridorBlockedForVehicle ? 'DETOUR ENFORCED' : 'CORRIDOR OPEN'}
              </span>
            </div>

            {/* Origin & Destination Readout */}
            <div className="space-y-1.5 font-mono text-[11px] mb-3">
              <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                <span className="text-slate-500 text-[10px] block">DEPARTURE ORIGIN:</span>
                <span className="text-cyan-300 font-bold">{selectedCorridor.originName}</span>
              </div>
              <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg">
                <span className="text-slate-500 text-[10px] block">DESTINATION HUB:</span>
                <span className="text-emerald-300 font-bold">{selectedCorridor.destinationName}</span>
              </div>
            </div>

            {/* Travel Time Metrics Comparison */}
            <div className="grid grid-cols-3 gap-2 font-mono text-[11px] mb-3">
              <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg text-center">
                <span className="text-slate-500 text-[10px] block">Nominal ETA</span>
                <span className="text-white font-bold text-sm mt-0.5">{selectedCorridor.nominalEtaMins}m</span>
              </div>
              <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg text-center">
                <span className="text-slate-500 text-[10px] block">Active ETA</span>
                <span className={`font-bold text-sm mt-0.5 ${isCorridorBlockedForVehicle ? 'text-red-400' : 'text-emerald-400'}`}>
                  {dynamicEtaMins}m
                </span>
              </div>
              <div className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg text-center">
                <span className="text-slate-500 text-[10px] block">Delay Delta</span>
                <span className={`font-bold text-sm mt-0.5 ${isCorridorBlockedForVehicle ? 'text-amber-400' : 'text-slate-400'}`}>
                  {isCorridorBlockedForVehicle ? `+${selectedCorridor.detourAddedMins}m` : '0m'}
                </span>
              </div>
            </div>

            {/* Dynamic Obstruction Status Alert Box */}
            {relevantObstruction && (
              <div
                className={`p-2.5 rounded-lg border text-xs font-mono mb-3 ${
                  relevantObstruction.isBlocked
                    ? 'bg-red-500/10 border-red-500/40 text-red-300'
                    : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between font-bold mb-1">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-current" />
                    <span>{relevantObstruction.isBlocked ? 'Active Hazard on Arterial' : 'Hazard Mitigated'}</span>
                  </div>
                  <button
                    onClick={() => toggleObstruction(relevantObstruction.id)}
                    className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded text-[10px]"
                  >
                    {relevantObstruction.isBlocked ? 'Simulate Clear' : 'Simulate Block'}
                  </button>
                </div>
                <p className="text-[11px] leading-relaxed opacity-90">
                  {relevantObstruction.name}: {relevantObstruction.type}{' '}
                  {relevantObstruction.waterDepthMeters > 0 && `(Water Depth: ${relevantObstruction.waterDepthMeters}m)`}.
                </p>
                {relevantObstruction.isBlocked && (
                  <div className="mt-1.5 text-[10px] text-amber-300">
                    Bypass: {relevantObstruction.alternateBypassNote}
                  </div>
                )}
              </div>
            )}

            {/* Turn-by-Turn Waypoints */}
            <div>
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 mb-2">
                <span className="font-bold text-white text-xs">Turn-by-Turn Dispatch Waypoints</span>
                <span className="text-[10px] font-mono text-slate-400">{selectedCorridor.turnByTurn.length} Legs</span>
              </div>

              <div className="space-y-2 font-mono text-[11px] max-h-56 overflow-y-auto pr-1">
                {selectedCorridor.turnByTurn.map((step, idx) => (
                  <div
                    key={idx}
                    className={`p-2 rounded-lg border ${
                      step.warning
                        ? 'bg-amber-500/10 border-amber-500/30'
                        : 'bg-slate-900/60 border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-1.5">
                        <span className="text-cyan-400 font-bold text-[10px] mt-0.5">#{idx + 1}</span>
                        <span className="text-slate-200 leading-snug">{step.instruction}</span>
                      </div>
                      <span className="text-slate-500 text-[10px] shrink-0 font-semibold">{step.distanceKm} km</span>
                    </div>

                    {step.warning && (
                      <div className="mt-1.5 pt-1 border-t border-amber-500/20 text-[10px] text-amber-300 font-sans leading-tight flex items-start gap-1">
                        <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0 mt-0.5" />
                        <span>{step.warning}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Road Obstructions Quick-Toggle Matrix */}
          <div className="bg-[#090D16] border border-slate-800 rounded-xl p-3 text-xs flex-1">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
              <span className="font-bold text-white text-xs">Metropolitan Road Obstructions</span>
              <span className="text-[10px] font-mono text-cyan-400">{obstructions.filter((o) => o.isBlocked).length} Active Blockades</span>
            </div>

            <div className="space-y-2 font-mono text-[11px]">
              {obstructions.map((obs) => (
                <div
                  key={obs.id}
                  onClick={() => toggleObstruction(obs.id)}
                  className={`p-2 rounded-lg border cursor-pointer transition-all ${
                    obs.isBlocked
                      ? 'bg-slate-900/90 border-red-500/40 hover:border-red-400'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-white text-[11px] truncate max-w-[200px]">{obs.name.split('&')[0]}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                        obs.isBlocked ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
                      }`}
                    >
                      {obs.isBlocked ? 'BLOCKED' : 'OPEN'}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {obs.type} {obs.waterDepthMeters > 0 && `· Depth ${obs.waterDepthMeters}m`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
