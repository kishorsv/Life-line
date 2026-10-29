export type EmergencyMode = 'Normal' | 'Elevated' | 'Disaster' | 'Evacuation';
export type ActiveTab =
  | 'overview'
  | 'live-map'
  | 'vulnerability'
  | 'resources'
  | 'what-if'
  | 'routes'
  | 'incidents'
  | 'citizen'
  | 'analytics'
  | 'admin';

export type Language = 'en' | 'kn';
export type Theme = 'dark' | 'light';

export interface WeatherData {
  source: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  current: {
    temp: number;
    feelsLike: number;
    humidity: number;
    precipitation: number;
    windSpeed: number;
    windDir: number;
    weatherCode: number;
    isDay: number;
  };
  forecast: {
    maxTemp: number;
    minTemp: number;
    rainSum: number;
    uvIndex: number;
  };
  updatedAt: string;
  status: 'VERIFIED_LIVE' | 'DEGRADED_SIMULATION';
}

export type HistoricalComparisonMode = 'overlay' | 'delta' | 'baseline' | 'live';

export interface HistoricalRiskSnapshot {
  riskScore: number;
  heatRisk: number;
  floodRisk: number;
  lst: number;
  category: 'Critical' | 'Elevated' | 'Moderate' | 'Low';
  trendNote: string;
  riverLevelMeters?: number;
}

export interface SectorData {
  id: string;
  name: string;
  category: 'Critical' | 'Elevated' | 'Moderate' | 'Low';
  riskScore: number;
  heatRisk: number;
  floodRisk: number;
  lst: number; // Land surface temp in Celsius
  ndvi: number; // Vegetation index (-1 to 1)
  ndbi: number; // Built-up index (-1 to 1)
  bbcCoverage: number; // Building block coverage %
  population: number;
  vulnerablePopulation: number;
  availableShelterCapacity: number;
  requiredWaterLiters: number;
  availableWaterLiters: number;
  roadAccessibilityStatus: 'Fully Open' | 'Partially Blocked' | 'Severe Closure';
  lat: number;
  lng: number;
  polygon: [number, number][];
  activeIncidentsCount: number;
  keyDrivers: string[];
  historical24h?: HistoricalRiskSnapshot;
}

export interface Facility {
  id: string;
  name: string;
  type: 'Cooling Center' | 'Emergency Shelter' | 'Drinking Water Point' | 'Medical Support';
  address: string;
  lat: number;
  lng: number;
  totalCapacity: number;
  currentOccupancy: number;
  waterSupplyLiters: number;
  generatorOnline: boolean;
  medicalStaffCount: number;
  status: 'Operational' | 'Near Capacity' | 'At Capacity' | 'Temporarily Closed';
  contact: string;
  sectorId: string;
  lastUpdated: string;
}

export interface Incident {
  id: string;
  code: string;
  category: 'Heat Stroke / Medical' | 'Urban Flash Flood' | 'Power Grid Failure' | 'Water Main Rupture' | 'Road Submersion' | 'Elderly Distress';
  severity: 'CRITICAL' | 'ELEVATED' | 'MODERATE' | 'LOW';
  title: string;
  description: string;
  address: string;
  sectorId: string;
  lat: number;
  lng: number;
  reportedAt: string;
  status: 'NEW' | 'TRIAGED' | 'DISPATCHED' | 'ON_SCENE' | 'RESOLVED';
  callerName?: string;
  callerPhone?: string;
  assignedUnit?: string;
  etaMinutes?: number;
  timeline: { time: string; action: string; actor: string }[];
}

export interface CitizenReport {
  id: string;
  category: 'Water Shortage' | 'Flooding' | 'Cooling Facility Issue' | 'Blocked Route' | 'Heat Emergency' | 'Other';
  title: string;
  description: string;
  locationName: string;
  lat: number;
  lng: number;
  submittedAt: string;
  status: 'PENDING_TRIAGE' | 'VERIFIED' | 'CORROBORATED' | 'RESOLVED';
  hasImage: boolean;
  aiVerificationSummary?: string;
  urgency: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface ResourceOptimizationResult {
  status: string;
  engine: string;
  totalWaterLitersReallocated: number;
  averageEstimatedTravelTimeMinutes: number;
  recommendations: {
    sectorId: string;
    sectorName: string;
    currentRiskScore: number;
    waterDeficitLiters: number;
    allocatedWaterTrucks: number;
    allocatedGenerators: number;
    allocatedStaffUnits: number;
    originHub: string;
    estimatedTravelTimeMinutes: number;
    projectedRiskReduction: number;
    operationalConstraints: string[];
  }[];
  generatedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  severity: 'CRITICAL' | 'ELEVATED' | 'WARNING' | 'INFO';
  timestamp: string;
  read: boolean;
  sectorId?: string;
}

export interface ThresholdBreachAlert {
  id: string;
  metric: 'HEAT_RISK' | 'FLOOD_RISK' | 'WATER_DEFICIT' | 'LST_TEMPERATURE' | 'SHELTER_CAPACITY';
  metricLabel: string;
  currentValue: number | string;
  thresholdValue: number | string;
  unit: string;
  severity: 'CRITICAL' | 'ELEVATED' | 'WARNING';
  sectorId: string;
  sectorName: string;
  headline: string;
  narrative: string;
  recommendedAction: string;
  timestamp: string;
  sourceSensor: string;
}

export type HeatmapVisualizationMode = 'composite' | 'incident-clusters' | 'vulnerability-metrics';
export type HeatmapTimeRange = '24h' | '7d' | '30d';
export type HeatmapCategoryFilter = 'ALL' | 'HEAT' | 'FLOOD' | 'INFRASTRUCTURE' | 'MEDICAL';

export interface HistoricalIncidentCluster {
  id: string;
  name: string;
  sectorId: string;
  lat: number;
  lng: number;
  radiusKm: number;
  incidentCount24h: number;
  incidentCount7d: number;
  incidentCount30d: number;
  densityCallsPerKm2: number;
  primaryCategory: string;
  severityRating: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  breakdown: { category: string; count: number; percentage: number }[];
  // Population Vulnerability Metrics
  sviScore: number; // Social Vulnerability Index (0.00 to 1.00)
  totalPopulation: number;
  vulnerablePopulation: number;
  elderlyPercentage: number; // Age 65+
  mobilityImpairedCount: number;
  canopyDeficitPct: number; // 1 - NDVI equivalent %
  buildingBlockCoveragePct: number;
  shelterDeficitPct: number;
  compositeVulnerabilityScore: number; // 0 - 100
  historicalHotspotTrend: string;
  tacticalIntervention: string;
}

export interface HistoricalDataPoint {
  id: string;
  lat: number;
  lng: number;
  weight: number; // 0.1 to 1.0
  category: 'Heat Stroke / Medical' | 'Urban Flash Flood' | 'Power Grid Failure' | 'Water Main Rupture' | 'Elderly Distress';
  timeframe: '24h' | '7d' | '30d';
  title: string;
}

export interface AutoDispatchCandidate {
  facilityId: string;
  facilityName: string;
  facilityType: Facility['type'] | string;
  assetType: string;
  assetUnitName: string;
  distanceKm: number;
  etaMinutes: number;
  matchScore: number;
  capabilityMatch: boolean;
  notes: string;
}

export interface AutoDispatchRecommendation {
  incidentId: string;
  incidentCode: string;
  incidentTitle: string;
  category: Incident['category'];
  severity: Incident['severity'];
  address: string;
  sectorId: string;
  lat: number;
  lng: number;
  status: Incident['status'];
  currentAssignedUnit?: string;
  priorityScore: number;
  recommendedAsset: string;
  selectedCandidate: AutoDispatchCandidate;
  alternativeCandidates: AutoDispatchCandidate[];
  dispatchJustification: string;
}

export interface AutoDispatchAuditEntry {
  id: string;
  timestamp: string;
  incidentId: string;
  incidentCode: string;
  incidentTitle: string;
  category: Incident['category'];
  severity: Incident['severity'];
  assignedUnit: string;
  originFacility: string;
  facilityId: string;
  distanceKm: number;
  etaMinutes: number;
  priorityScore: number;
  solverStrategy: string;
  aiReasoning: string;
  rejectedAlternatives: {
    facilityName: string;
    distanceKm: number;
    etaMinutes: number;
    rejectionReason: string;
  }[];
  metricsEvaluated: {
    severityMultiplier: number;
    proximityScore: number;
    specialtyMatch: boolean;
    roadCondition: string;
  };
  operatorStatus: 'AUTO_APPROVED' | 'MANUAL_OVERRIDE' | 'EXECUTED';
}

export type UserRole = 'commander' | 'dispatcher' | 'logistics' | 'citizen';

export interface OperatorProfile {
  id: string;
  name: string;
  role: UserRole;
  title: string;
  level: number;
  callsign: string;
  division: string;
  email?: string;
  photoURL?: string;
}

export interface UserProfile extends OperatorProfile {
  email: string;
  createdAt?: string;
  updatedAt?: string;
}


