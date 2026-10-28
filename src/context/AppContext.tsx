import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  ActiveTab,
  CitizenReport,
  EmergencyMode,
  Facility,
  Incident,
  Language,
  NotificationItem,
  SectorData,
  Theme,
  ThresholdBreachAlert,
  WeatherData,
  HistoricalComparisonMode,
  UserRole,
  OperatorProfile,
} from '../types';
import { getTranslation } from '../utils/translations';
import { alertService } from '../services/alertService';
import {
  INITIAL_WEATHER,
  INITIAL_SECTORS,
  INITIAL_FACILITIES,
  INITIAL_INCIDENTS,
  INITIAL_CITIZEN_REPORTS,
} from '../data/seedData';

export const OPERATOR_ROLES: Record<UserRole, OperatorProfile> = {
  commander: {
    id: 'OP-01',
    name: 'Cmdr. Sarah Jenkins',
    role: 'commander',
    title: 'Incident Commander',
    level: 4,
    callsign: 'EOC-ALPHA-1',
    division: 'Emergency Management Agency',
  },
  dispatcher: {
    id: 'OP-02',
    name: 'Officer David Vance',
    role: 'dispatcher',
    title: 'CAD Senior Dispatcher',
    level: 3,
    callsign: 'DISPATCH-LEAD',
    division: 'Metro Emergency Communications',
  },
  logistics: {
    id: 'OP-03',
    name: 'Elena Rostova',
    role: 'logistics',
    title: 'Facility Logistics Lead',
    level: 2,
    callsign: 'SUPPLY-DIRECT',
    division: 'Critical Infrastructure & Shelters',
  },
  citizen: {
    id: 'GUEST-01',
    name: 'Public Citizen Observer',
    role: 'citizen',
    title: 'Citizen Portal Guest',
    level: 1,
    callsign: 'PUBLIC-ACCESS',
    division: 'Community Triage Network',
  },
};

interface AppContextType {
  page: 'landing' | 'dashboard';
  setPage: (page: 'landing' | 'dashboard') => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedSector: SectorData | null;
  setSelectedSector: (sector: SectorData | null) => void;
  selectedFacility: Facility | null;
  setSelectedFacility: (facility: Facility | null) => void;
  selectedIncident: Incident | null;
  setSelectedIncident: (incident: Incident | null) => void;
  sectors: SectorData[];
  facilities: Facility[];
  incidents: Incident[];
  citizenReports: CitizenReport[];
  weather: WeatherData | null;
  emergencyMode: EmergencyMode;
  setEmergencyMode: (mode: EmergencyMode) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  is3DMode: boolean;
  setIs3DMode: (val: boolean) => void;
  showHistoricalComparison: boolean;
  setShowHistoricalComparison: (val: boolean) => void;
  historicalComparisonMode: HistoricalComparisonMode;
  setHistoricalComparisonMode: (mode: HistoricalComparisonMode) => void;
  historicalTimelineHour: number;
  setHistoricalTimelineHour: React.Dispatch<React.SetStateAction<number>>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isMobileNavOpen: boolean;
  setIsMobileNavOpen: (open: boolean) => void;
  isRightPanelOpen: boolean;
  setIsRightPanelOpen: (open: boolean) => void;
  currentUser: OperatorProfile;
  setCurrentUserRole: (role: UserRole) => void;
  hasPermission: (minLevel: number) => boolean;
  notifications: NotificationItem[];
  acknowledgeNotification: (id: string) => void;
  currentBreachAlert: ThresholdBreachAlert | null;
  setCurrentBreachAlert: (alert: ThresholdBreachAlert | null) => void;
  dismissCurrentAlert: () => void;
  triggerAlertDrill: (preset?: 'heat' | 'flood' | 'water' | 'capacity') => ThresholdBreachAlert;
  isExplainModalOpen: boolean;
  setIsExplainModalOpen: (open: boolean) => void;
  isTTSModalOpen: boolean;
  setIsTTSModalOpen: (open: boolean) => void;
  isNewIncidentModalOpen: boolean;
  setIsNewIncidentModalOpen: (open: boolean) => void;
  isEditFacilityModalOpen: boolean;
  setIsEditFacilityModalOpen: (open: boolean) => void;
  t: ReturnType<typeof getTranslation>;
  refreshData: () => Promise<void>;
  updateFacilityCapacity: (id: string, occupancy: number, water: number, status?: Facility['status']) => Promise<void>;
  addIncident: (data: Partial<Incident>) => Promise<Incident>;
  updateIncidentState: (
    id: string,
    status: Incident['status'],
    assignedUnit?: string,
    etaMinutes?: number,
    note?: string,
    actor?: string
  ) => Promise<void>;
  submitCitizenReport: (data: Partial<CitizenReport> & { imageBase64?: string }) => Promise<CitizenReport>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [page, setPage] = useState<'landing' | 'dashboard'>('landing');
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [sectors, setSectors] = useState<SectorData[]>(INITIAL_SECTORS);
  const [facilities, setFacilities] = useState<Facility[]>(INITIAL_FACILITIES);
  const [incidents, setIncidents] = useState<Incident[]>(INITIAL_INCIDENTS);
  const [citizenReports, setCitizenReports] = useState<CitizenReport[]>(INITIAL_CITIZEN_REPORTS);
  const [selectedSector, setSelectedSector] = useState<SectorData | null>(INITIAL_SECTORS[0] || null);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(INITIAL_INCIDENTS[0] || null);
  const [weather, setWeather] = useState<WeatherData | null>(INITIAL_WEATHER);
  const [emergencyMode, setEmergencyMode] = useState<EmergencyMode>('Disaster');
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('dark');
  const [is3DMode, setIs3DMode] = useState<boolean>(false);
  const [showHistoricalComparison, setShowHistoricalComparison] = useState<boolean>(false);
  const [historicalComparisonMode, setHistoricalComparisonMode] = useState<HistoricalComparisonMode>('overlay');
  const [historicalTimelineHour, setHistoricalTimelineHour] = useState<number>(-24);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<OperatorProfile>(OPERATOR_ROLES.commander);

  const setCurrentUserRole = (role: UserRole) => {
    setCurrentUser(OPERATOR_ROLES[role] || OPERATOR_ROLES.commander);
  };

  const hasPermission = (minLevel: number) => {
    return currentUser.level >= minLevel;
  };

  const [isExplainModalOpen, setIsExplainModalOpen] = useState(false);
  const [isTTSModalOpen, setIsTTSModalOpen] = useState(false);
  const [isNewIncidentModalOpen, setIsNewIncidentModalOpen] = useState(false);
  const [isEditFacilityModalOpen, setIsEditFacilityModalOpen] = useState(false);
  const [currentBreachAlert, setCurrentBreachAlert] = useState<ThresholdBreachAlert | null>(null);

  const dismissCurrentAlert = () => {
    setCurrentBreachAlert(null);
  };

  const triggerAlertDrill = (preset?: 'heat' | 'flood' | 'water' | 'capacity') => {
    return alertService.simulateBreach(preset);
  };

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'NOTIF-1',
      title: 'CRITICAL: Heat Stroke Surge at 7th Ave SW',
      message: '3 elderly individuals collapsed. Triage Medic-02 dispatched. Pre-position cooling bus.',
      severity: 'CRITICAL',
      timestamp: '6 mins ago',
      read: false,
      sectorId: 'SEC-DOWNTOWN',
    },
    {
      id: 'NOTIF-2',
      title: 'ELEVATED: Bow River Underpass Flooded',
      message: 'Submersion depth 0.9m. Bridge barricaded by HAZMAT-01 unit.',
      severity: 'ELEVATED',
      timestamp: '18 mins ago',
      read: false,
      sectorId: 'SEC-RIVERBED',
    },
    {
      id: 'NOTIF-3',
      title: 'FACILITY ALERT: Riverbed Community Pavilion At Capacity',
      message: 'Occupancy 440/450. Diverting incoming evacuees to Memorial High School.',
      severity: 'CRITICAL',
      timestamp: '22 mins ago',
      read: false,
      sectorId: 'SEC-RIVERBED',
    },
  ]);

  const t = getTranslation(language);

  // Sync theme to root class
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const refreshData = async () => {
    try {
      // 1. Weather
      try {
        const weatherRes = await fetch('/api/weather/current');
        if (weatherRes.ok) {
          const weatherJson = await weatherRes.json();
          setWeather(weatherJson);
        }
      } catch {
        // Retain verified baseline weather if dev server is warming up
      }

      // 2. Sectors
      try {
        const sectorsRes = await fetch('/api/sectors');
        if (sectorsRes.ok) {
          const data = await sectorsRes.json();
          if (data.sectors && data.sectors.length > 0) {
            setSectors(data.sectors);
            if (!selectedSector) {
              setSelectedSector(data.sectors[0]);
            }
          }
        }
      } catch {
        // Retain local sector data
      }

      // 3. Facilities
      try {
        const facRes = await fetch('/api/facilities');
        if (facRes.ok) {
          const data = await facRes.json();
          if (data.facilities) {
            setFacilities(data.facilities);
          }
        }
      } catch {
        // Retain local facilities
      }

      // 4. Incidents
      try {
        const incRes = await fetch('/api/incidents');
        if (incRes.ok) {
          const data = await incRes.json();
          if (data.incidents) {
            setIncidents(data.incidents);
          }
        }
      } catch {
        // Retain local incidents
      }

      // 5. Citizen Reports
      try {
        const citRes = await fetch('/api/citizen-reports');
        if (citRes.ok) {
          const data = await citRes.json();
          if (data.reports) {
            setCitizenReports(data.reports);
          }
        }
      } catch {
        // Retain local citizen reports
      }
    } catch (err: any) {
      console.warn('Backend API connection initializing; telemetry cache active:', err?.message || err);
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Listen to AlertService for threshold breach notifications
  useEffect(() => {
    const unsubscribe = alertService.subscribe((alert) => {
      setCurrentBreachAlert(alert);
      setNotifications((prev) => [
        {
          id: `NOTIF-${Date.now()}`,
          title: alert.headline,
          message: alert.narrative,
          severity: alert.severity,
          timestamp: 'Just now',
          read: false,
          sectorId: alert.sectorId,
        },
        ...prev,
      ]);
    });

    alertService.startLiveStream(() => sectors, () => facilities, 25000);

    return () => {
      unsubscribe();
      alertService.stopLiveStream();
    };
  }, [sectors, facilities]);

  const updateFacilityCapacity = async (id: string, occupancy: number, water: number, status?: Facility['status']) => {
    // 1. Optimistic local state update
    setFacilities((prev) =>
      prev.map((f) => {
        if (f.id === id) {
          const updated = {
            ...f,
            currentOccupancy: occupancy,
            waterSupplyLiters: water,
            status: status || f.status,
            lastUpdated: 'Just now',
          };
          if (selectedFacility?.id === id) {
            setSelectedFacility(updated);
          }
          return updated;
        }
        return f;
      })
    );

    // 2. Persist to server API if reachable
    try {
      const res = await fetch(`/api/facilities/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentOccupancy: occupancy, waterSupplyLiters: water, status }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.facility) {
          setFacilities((prev) => prev.map((f) => (f.id === id ? data.facility : f)));
          if (selectedFacility?.id === id) {
            setSelectedFacility(data.facility);
          }
        }
      }
    } catch {
      // Local state already updated optimistically
    }
  };

  const addIncident = async (payload: Partial<Incident>): Promise<Incident> => {
    const generatedId = `INC-${Math.floor(100 + Math.random() * 900)}`;
    const fallbackIncident: Incident = {
      id: generatedId,
      code: `${generatedId.toLowerCase()}${Math.random().toString(36).substring(2, 6)}`,
      category: payload.category || 'Heat Stroke / Medical',
      severity: payload.severity || 'ELEVATED',
      title: payload.title || 'Emergency Call',
      description: payload.description || 'Logged via CAD terminal.',
      address: payload.address || 'Metro Sector Coordinates',
      sectorId: payload.sectorId || 'SEC-DOWNTOWN',
      lat: payload.lat || 51.048,
      lng: payload.lng || -114.07,
      reportedAt: 'Just now',
      status: 'TRIAGED',
      callerName: payload.callerName || currentUser.name,
      callerPhone: payload.callerPhone || '+1 (403) 555-0100',
      timeline: [
        { time: 'Just now', action: 'Incident created & logged in CAD system', actor: currentUser.name },
        { time: 'Just now', action: 'Priority assigned by Early Warning Engine', actor: 'LIFE-LINE AI' },
      ],
    };

    try {
      const res = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.incident) {
          setIncidents((prev) => [data.incident, ...prev.filter((i) => i.id !== data.incident.id)]);
          setSelectedIncident(data.incident);
          return data.incident;
        }
      }
    } catch {
      // Fallback to local state creation
    }

    setIncidents((prev) => [fallbackIncident, ...prev]);
    setSelectedIncident(fallbackIncident);
    return fallbackIncident;
  };

  const updateIncidentState = async (
    id: string,
    status: Incident['status'],
    assignedUnit?: string,
    etaMinutes?: number,
    note?: string,
    actor?: string
  ) => {
    // 1. Optimistic local update
    setIncidents((prev) =>
      prev.map((i) => {
        if (i.id === id) {
          const updated: Incident = {
            ...i,
            status,
            assignedUnit: assignedUnit !== undefined ? assignedUnit : i.assignedUnit,
            etaMinutes: etaMinutes !== undefined ? etaMinutes : i.etaMinutes,
            timeline: [
              {
                time: 'Just now',
                action: note || `Status transitioned to ${status}`,
                actor: actor || currentUser.name,
              },
              ...i.timeline,
            ],
          };
          if (selectedIncident?.id === id) {
            setSelectedIncident(updated);
          }
          return updated;
        }
        return i;
      })
    );

    // 2. Persist to server API
    try {
      const res = await fetch(`/api/incidents/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, assignedUnit, etaMinutes, note, actor: actor || currentUser.name }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.incident) {
          setIncidents((prev) => prev.map((i) => (i.id === id ? data.incident : i)));
          if (selectedIncident?.id === id) {
            setSelectedIncident(data.incident);
          }
        }
      }
    } catch {
      // Optimistic update already saved
    }
  };

  const submitCitizenReport = async (payload: Partial<CitizenReport> & { imageBase64?: string }): Promise<CitizenReport> => {
    const fallbackReport: CitizenReport = {
      id: `CIT-${Math.floor(200 + Math.random() * 800)}`,
      category: payload.category || 'Other',
      title: payload.title || 'Community Observation',
      description: payload.description || 'Submitted via Citizen Portal.',
      locationName: payload.locationName || 'Citizen GPS Pin, Calgary',
      lat: payload.lat || 51.045,
      lng: payload.lng || -114.07,
      submittedAt: 'Just now',
      status: 'PENDING_TRIAGE',
      hasImage: !!payload.imageBase64,
      aiVerificationSummary: payload.imageBase64
        ? 'Visual evidence logged: Pending emergency dispatcher CAD cross-check.'
        : undefined,
      urgency: payload.category === 'Heat Emergency' || payload.category === 'Flooding' ? 'HIGH' : 'MEDIUM',
    };

    try {
      const res = await fetch('/api/citizen-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.report) {
          setCitizenReports((prev) => [data.report, ...prev]);
          return data.report;
        }
      }
    } catch {
      // Local fallback
    }

    setCitizenReports((prev) => [fallbackReport, ...prev]);
    return fallbackReport;
  };

  const acknowledgeNotification = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <AppContext.Provider
      value={{
        page,
        setPage,
        activeTab,
        setActiveTab,
        selectedSector,
        setSelectedSector,
        selectedFacility,
        setSelectedFacility,
        selectedIncident,
        setSelectedIncident,
        sectors,
        facilities,
        incidents,
        citizenReports,
        weather,
        emergencyMode,
        setEmergencyMode,
        language,
        setLanguage,
        theme,
        setTheme,
        toggleTheme,
        is3DMode,
        setIs3DMode,
        showHistoricalComparison,
        setShowHistoricalComparison,
        historicalComparisonMode,
        setHistoricalComparisonMode,
        historicalTimelineHour,
        setHistoricalTimelineHour,
        searchQuery,
        setSearchQuery,
        isMobileNavOpen,
        setIsMobileNavOpen,
        isRightPanelOpen,
        setIsRightPanelOpen,
        currentUser,
        setCurrentUserRole,
        hasPermission,
        notifications,
        acknowledgeNotification,
        currentBreachAlert,
        setCurrentBreachAlert,
        dismissCurrentAlert,
        triggerAlertDrill,
        isExplainModalOpen,
        setIsExplainModalOpen,
        isTTSModalOpen,
        setIsTTSModalOpen,
        isNewIncidentModalOpen,
        setIsNewIncidentModalOpen,
        isEditFacilityModalOpen,
        setIsEditFacilityModalOpen,
        t,
        refreshData,
        updateFacilityCapacity,
        addIncident,
        updateIncidentState,
        submitCitizenReport,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
