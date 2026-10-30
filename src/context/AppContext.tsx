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
import { User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  signInWithGoogle,
  logOut,
  testConnection,
  fetchSectors,
  fetchFacilities,
  fetchIncidents,
  fetchCitizenReports,
  updateFacilityInDb,
  saveIncidentToDb,
  updateIncidentInDb,
  deleteIncidentFromDb,
  saveCitizenReportToDb,
  saveUserProfileToDb,
  fetchUserProfile,
} from '../services/firebase';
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
  firebaseUser: FirebaseUser | null;
  dbStatus: 'connected' | 'syncing' | 'offline';
  isAuthLoading: boolean;
  loginWithGoogle: () => Promise<void>;
  logoutUser: () => Promise<void>;
  deleteIncident: (id: string) => Promise<void>;
  submitCitizenReport: (data: Partial<CitizenReport> & { imageBase64?: string }) => Promise<CitizenReport>;
  audioAlertsEnabled: boolean;
  setAudioAlertsEnabled: (enabled: boolean) => void;
  playAlertChime: () => void;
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
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [dbStatus, setDbStatus] = useState<'connected' | 'syncing' | 'offline'>('syncing');
  const [audioAlertsEnabled, setAudioAlertsEnabledState] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('lifeline_audio_alerts');
      return stored !== null ? stored === 'true' : true;
    } catch {
      return true;
    }
  });

  const setAudioAlertsEnabled = (enabled: boolean) => {
    setAudioAlertsEnabledState(enabled);
    alertService.setAudioEnabled(enabled);
    try {
      localStorage.setItem('lifeline_audio_alerts', String(enabled));
    } catch {}
  };

  const playAlertChime = () => {
    alertService.playEmergencyChime();
  };

  useEffect(() => {
    alertService.setAudioEnabled(audioAlertsEnabled);
  }, [audioAlertsEnabled]);

  const setCurrentUserRole = (role: UserRole) => {
    setCurrentUser(OPERATOR_ROLES[role] || OPERATOR_ROLES.commander);
  };

  const hasPermission = (minLevel: number) => {
    return currentUser.level >= minLevel;
  };

  // Google Authentication Integration
  const loginWithGoogle = async () => {
    try {
      const user = await signInWithGoogle();
      if (user) {
        setFirebaseUser(user);
      }
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  const logoutUser = async () => {
    try {
      await logOut();
      setFirebaseUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Initial Auth & Connection Initialization
  useEffect(() => {
    testConnection().then((connected) => {
      setDbStatus(connected ? 'connected' : 'offline');
    });

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setIsAuthLoading(false);
      if (user) {
        try {
          const profile = await fetchUserProfile(user.uid);
          if (profile) {
            setCurrentUser(profile);
          } else {
            const newProfile = {
              id: user.uid,
              name: user.displayName || user.email?.split('@')[0] || 'CAD Operator',
              role: currentUser.role,
              title: currentUser.title,
              level: currentUser.level,
              callsign: currentUser.callsign,
              division: currentUser.division,
              email: user.email || 'operator@emergency.cad',
              photoURL: user.photoURL || undefined,
            };
            setCurrentUser(newProfile);
            await saveUserProfileToDb(newProfile);
          }
        } catch (e) {
          console.warn('Could not sync user profile to DB:', e);
        }
      }
    });

    return () => unsubscribe();
  }, []);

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
      // 1. Live Weather
      try {
        const weatherRes = await fetch('/api/weather/current');
        if (weatherRes.ok) {
          const weatherJson = await weatherRes.json();
          setWeather(weatherJson);
        }
      } catch {
        // Retain verified baseline weather
      }

      // 2. Sectors from persistent Firestore
      try {
        const dbSectors = await fetchSectors();
        if (dbSectors && dbSectors.length > 0) {
          setSectors(dbSectors);
          if (!selectedSector) setSelectedSector(dbSectors[0]);
          setDbStatus('connected');
        }
      } catch {
        // Fall back to REST API
        const sectorsRes = await fetch('/api/sectors');
        if (sectorsRes.ok) {
          const data = await sectorsRes.json();
          if (data.sectors && data.sectors.length > 0) {
            setSectors(data.sectors);
            if (!selectedSector) setSelectedSector(data.sectors[0]);
          }
        }
      }

      // 3. Facilities from persistent Firestore
      try {
        const dbFacs = await fetchFacilities();
        if (dbFacs && dbFacs.length > 0) {
          setFacilities(dbFacs);
          setDbStatus('connected');
        }
      } catch {
        const facRes = await fetch('/api/facilities');
        if (facRes.ok) {
          const data = await facRes.json();
          if (data.facilities) setFacilities(data.facilities);
        }
      }

      // 4. Incidents from persistent Firestore
      try {
        const dbIncidents = await fetchIncidents();
        if (dbIncidents && dbIncidents.length > 0) {
          setIncidents(dbIncidents);
          setDbStatus('connected');
        }
      } catch {
        const incRes = await fetch('/api/incidents');
        if (incRes.ok) {
          const data = await incRes.json();
          if (data.incidents) setIncidents(data.incidents);
        }
      }

      // 5. Citizen Reports from persistent Firestore
      try {
        const dbReports = await fetchCitizenReports();
        if (dbReports && dbReports.length > 0) {
          setCitizenReports(dbReports);
          setDbStatus('connected');
        }
      } catch {
        const citRes = await fetch('/api/citizen-reports');
        if (citRes.ok) {
          const data = await citRes.json();
          if (data.reports) setCitizenReports(data.reports);
        }
      }
    } catch (err: any) {
      console.warn('Backend sync encountered:', err?.message || err);
      setDbStatus('offline');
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

    // 2. Persist directly to Cloud Firestore
    try {
      await updateFacilityInDb(id, {
        currentOccupancy: occupancy,
        waterSupplyLiters: water,
        ...(status ? { status } : {}),
      });
      setDbStatus('connected');
    } catch (err) {
      console.warn('Firestore facility update failed, attempting REST fallback:', err);
    }

    // 3. Sync to REST API if reachable
    try {
      await fetch(`/api/facilities/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentOccupancy: occupancy, waterSupplyLiters: water, status }),
      });
    } catch {
      // Local state already updated
    }
  };

  const addIncident = async (payload: Partial<Incident>): Promise<Incident> => {
    const generatedId = `INC-${Math.floor(100 + Math.random() * 900)}`;
    const newIncident: Incident = {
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

    // 1. Optimistic local state update
    setIncidents((prev) => [newIncident, ...prev]);
    setSelectedIncident(newIncident);

    // Audio chime for urgent incoming incidents if audio alert toggle is enabled
    if (audioAlertsEnabled && (newIncident.severity === 'CRITICAL' || newIncident.severity === 'ELEVATED')) {
      alertService.playEmergencyChime();
    }

    // 2. Save directly to Cloud Firestore
    try {
      await saveIncidentToDb(newIncident);
      setDbStatus('connected');
    } catch (err) {
      console.warn('Firestore incident creation failed, attempting REST fallback:', err);
    }

    // 3. Sync to REST API if running
    try {
      await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newIncident),
      });
    } catch {}

    return newIncident;
  };

  const updateIncidentState = async (
    id: string,
    status: Incident['status'],
    assignedUnit?: string,
    etaMinutes?: number,
    note?: string,
    actor?: string
  ) => {
    const timeNow = 'Just now';
    const actionNote = note || `Status transitioned to ${status}`;
    const actorName = actor || currentUser.name;

    // 1. Optimistic local update
    let updatedIncident: Incident | null = null;
    setIncidents((prev) =>
      prev.map((i) => {
        if (i.id === id) {
          const updated: Incident = {
            ...i,
            status,
            assignedUnit: assignedUnit !== undefined ? assignedUnit : i.assignedUnit,
            etaMinutes: etaMinutes !== undefined ? etaMinutes : i.etaMinutes,
            timeline: [
              { time: timeNow, action: actionNote, actor: actorName },
              ...i.timeline,
            ],
          };
          updatedIncident = updated;
          if (selectedIncident?.id === id) {
            setSelectedIncident(updated);
          }
          return updated;
        }
        return i;
      })
    );

    // 2. Persist to Cloud Firestore
    try {
      await updateIncidentInDb(id, {
        status,
        ...(assignedUnit !== undefined ? { assignedUnit } : {}),
        ...(etaMinutes !== undefined ? { etaMinutes } : {}),
        timeline: updatedIncident ? (updatedIncident as Incident).timeline : [],
      });
      setDbStatus('connected');
    } catch (err) {
      console.warn('Firestore incident update error:', err);
    }

    // 3. Sync to REST API if reachable
    try {
      await fetch(`/api/incidents/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, assignedUnit, etaMinutes, note: actionNote, actor: actorName }),
      });
    } catch {}
  };

  const deleteIncident = async (id: string): Promise<void> => {
    // 1. Optimistic local update
    setIncidents((prev) => prev.filter((i) => i.id !== id));
    if (selectedIncident?.id === id) {
      setSelectedIncident(null);
    }

    // 2. Persist deletion in Cloud Firestore
    try {
      await deleteIncidentFromDb(id);
      setDbStatus('connected');
    } catch (err) {
      console.warn('Firestore delete incident error:', err);
    }
  };

  const submitCitizenReport = async (payload: Partial<CitizenReport> & { imageBase64?: string }): Promise<CitizenReport> => {
    const newReport: CitizenReport = {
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

    // 1. Optimistic update
    setCitizenReports((prev) => [newReport, ...prev]);

    // 2. Save directly to Cloud Firestore
    try {
      await saveCitizenReportToDb(newReport);
      setDbStatus('connected');
    } catch (err) {
      console.warn('Firestore citizen report save error:', err);
    }

    // 3. Sync to REST API
    try {
      await fetch('/api/citizen-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {}

    return newReport;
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
        firebaseUser,
        dbStatus,
        isAuthLoading,
        loginWithGoogle,
        logoutUser,
        deleteIncident,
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
        audioAlertsEnabled,
        setAudioAlertsEnabled,
        playAlertChime,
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
