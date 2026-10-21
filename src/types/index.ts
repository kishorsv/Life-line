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
  severity: 'CRITICAL' | 'ELEVATED' | 'INFO';
  timestamp: string;
  read: boolean;
  sectorId?: string;
}
