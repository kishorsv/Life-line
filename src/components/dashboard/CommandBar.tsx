import React, { useState, useMemo } from 'react';
import { useApp, OPERATOR_ROLES } from '../../context/AppContext';
import { EmergencyMode, UserRole } from '../../types';
import {
  ShieldAlert,
  Search,
  Bell,
  Sun,
  Moon,
  Volume2,
  Sparkles,
  ChevronDown,
  Globe,
  Radio,
  ExternalLink,
  CheckCircle2,
  X,
  AlertOctagon,
  Flame,
  Droplets,
  Warehouse,
  Menu,
  Activity,
  Layers,
  MapPin,
  Truck,
  UserCheck,
  Lock,
  Database,
  LogIn,
  LogOut,
  VolumeX,
} from 'lucide-react';

export const CommandBar: React.FC = () => {
  const {
    emergencyMode,
    setEmergencyMode,
    weather,
    language,
    setLanguage,
    theme,
    toggleTheme,
    notifications,
    acknowledgeNotification,
    searchQuery,
    setSearchQuery,
    triggerAlertDrill,
    setIsExplainModalOpen,
    setIsTTSModalOpen,
    setIsNewIncidentModalOpen,
    setPage,
    sectors,
    facilities,
    incidents,
    citizenReports,
    setSelectedSector,
    setSelectedFacility,
    setSelectedIncident,
    setActiveTab,
    isMobileNavOpen,
    setIsMobileNavOpen,
    isRightPanelOpen,
    setIsRightPanelOpen,
    currentUser,
    setCurrentUserRole,
    hasPermission,
    firebaseUser,
    dbStatus,
    loginWithGoogle,
    logoutUser,
    audioAlertsEnabled,
    setAudioAlertsEnabled,
    playAlertChime,
    t,
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showDrillMenu, setShowDrillMenu] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [roleNotice, setRoleNotice] = useState<string | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const modes: EmergencyMode[] = ['Normal', 'Elevated', 'Disaster', 'Evacuation'];

  // Global search filtering
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matchedSectors = sectors.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    ).slice(0, 4);

    const matchedFacilities = facilities.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.type.toLowerCase().includes(q) ||
        f.address.toLowerCase().includes(q)
    ).slice(0, 4);

    const matchedIncidents = incidents.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.code.toLowerCase().includes(q) ||
        i.address.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.severity.toLowerCase().includes(q)
    ).slice(0, 4);

    const matchedReports = citizenReports.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.locationName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    ).slice(0, 3);

    const totalMatches =
      matchedSectors.length +
      matchedFacilities.length +
      matchedIncidents.length +
      matchedReports.length;

    return {
      totalMatches,
      sectors: matchedSectors,
      facilities: matchedFacilities,
      incidents: matchedIncidents,
      reports: matchedReports,
    };
  }, [searchQuery, sectors, facilities, incidents, citizenReports]);

  return (
    <header className="h-16 px-3 sm:px-4 bg-[#090D16] border-b border-slate-800 flex items-center justify-between gap-3 sm:gap-4 select-none z-30 shrink-0 relative">
      {/* Toast Notice for Role Restrictions */}
      {roleNotice && (
        <div className="absolute top-18 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-amber-500/50 text-amber-300 px-4 py-2 rounded-xl text-xs font-mono shadow-2xl flex items-center gap-2 animate-in fade-in zoom-in-95">
          <Lock className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{roleNotice}</span>
          <button onClick={() => setRoleNotice(null)} className="ml-2 text-slate-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Left: Hamburger (Mobile) + Brand + Mode Switcher */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Mobile Hamburger Drawer Toggle */}
        <button
          onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
          className="md:hidden p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg transition-colors"
          title="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5 text-cyan-400" />
        </button>

        {/* Brand Lockup */}
        <div
          onClick={() => setPage('landing')}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
          title="Return to Public Overview"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#ff2a5f] to-rose-700 flex items-center justify-center shadow-lg shadow-rose-500/30 group-hover:scale-105 transition-transform">
            <svg
              className="w-4 h-4 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              <path d="M3.5 12h4l2-4 3 8 2-4h6" />
            </svg>
          </div>
          <div className="hidden xs:block">
            <div className="flex items-center gap-1 leading-none">
              <span className="font-bold text-base tracking-tight text-white font-sans">LIFE-LINE</span>
              <span className="font-bold text-base tracking-tight text-[#ff2a5f] font-sans">AI</span>
            </div>
            <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
              CAD Command
            </div>
          </div>
        </div>

        {/* Emergency Mode Segmented Bar */}
        <div className="hidden md:flex items-center p-1 bg-slate-900 border border-slate-800 rounded-lg">
          {modes.map((mode) => {
            const isActive = emergencyMode === mode;
            let activeColor = 'bg-cyan-500 text-slate-950';
            if (mode === 'Disaster') activeColor = 'bg-red-600 text-white shadow-lg shadow-red-600/30';
            if (mode === 'Evacuation') activeColor = 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30';
            if (mode === 'Elevated') activeColor = 'bg-orange-500 text-white';

            return (
              <button
                key={mode}
                onClick={() => setEmergencyMode(mode)}
                className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                  isActive ? `${activeColor} font-bold` : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode}
              </button>
            );
          })}
        </div>

        {/* Firestore Database Sync Status */}
        <div
          className={`hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-colors ${
            dbStatus === 'connected'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
              : dbStatus === 'syncing'
              ? 'bg-amber-950/40 border-amber-500/40 text-amber-300'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
          }`}
          title={
            dbStatus === 'connected'
              ? 'Cloud Firestore live persistence active'
              : dbStatus === 'syncing'
              ? 'Synchronizing with Firestore...'
              : 'Local caching mode active'
          }
        >
          <span
            className={`w-2 h-2 rounded-full ${
              dbStatus === 'connected'
                ? 'bg-emerald-400 animate-pulse'
                : dbStatus === 'syncing'
                ? 'bg-amber-400 animate-pulse'
                : 'bg-rose-400'
            }`}
          />
          <Database className="w-3 h-3 text-cyan-400" />
          <span className="font-semibold text-[10px] tracking-wide">
            {dbStatus === 'connected' ? 'FIRESTORE PERSISTENT' : dbStatus === 'syncing' ? 'SYNCING DB...' : 'OFFLINE CACHE'}
          </span>
        </div>
      </div>

      {/* Center: Global CAD Search Bar with Real-Time Results Dropdown */}
      <div className="flex-1 max-w-md hidden lg:block relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setIsSearchFocused(true)}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sectors, shelters, calls, fleet units... (Esc to close)"
            className="w-full pl-9 pr-8 py-1.5 bg-slate-900/90 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setIsSearchFocused(false);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Interactive Search Popover Results */}
        {isSearchFocused && searchResults && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl p-3 z-50 max-h-96 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-[11px] font-mono text-slate-400">
              <span>CAD Search: {searchResults.totalMatches} Matches</span>
              <button
                onClick={() => setIsSearchFocused(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close (Esc)
              </button>
            </div>

            {searchResults.totalMatches === 0 ? (
              <div className="py-4 text-center text-xs text-slate-400">
                No matching operational records for &ldquo;<span className="text-white font-mono">{searchQuery}</span>&rdquo;.
                <div className="text-[10px] text-slate-500 mt-1">
                  Try searching &quot;Downtown&quot;, &quot;Water&quot;, &quot;Medic&quot;, or &quot;Flood&quot;.
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Sectors */}
                {searchResults.sectors.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase font-mono text-cyan-400 font-bold mb-1 flex items-center gap-1.5">
                      <Layers className="w-3 h-3" />
                      <span>Sectors & Districts</span>
                    </div>
                    <div className="space-y-1">
                      {searchResults.sectors.map((sec) => (
                        <div
                          key={sec.id}
                          onClick={() => {
                            setSelectedSector(sec);
                            setActiveTab('live-map');
                            setIsSearchFocused(false);
                          }}
                          className="p-2 hover:bg-slate-800 rounded-lg cursor-pointer flex items-center justify-between text-xs transition-colors"
                        >
                          <div>
                            <span className="font-semibold text-white block">{sec.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              Pop: {sec.population.toLocaleString()} · Temp {sec.lst}°C
                            </span>
                          </div>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                              sec.category === 'Critical'
                                ? 'bg-red-500/20 text-red-400'
                                : sec.category === 'Elevated'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-emerald-500/20 text-emerald-400'
                            }`}
                          >
                            {sec.riskScore}/100
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Facilities */}
                {searchResults.facilities.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase font-mono text-emerald-400 font-bold mb-1 flex items-center gap-1.5">
                      <Warehouse className="w-3 h-3" />
                      <span>Emergency Facilities</span>
                    </div>
                    <div className="space-y-1">
                      {searchResults.facilities.map((fac) => (
                        <div
                          key={fac.id}
                          onClick={() => {
                            setSelectedFacility(fac);
                            setActiveTab('resources');
                            setIsSearchFocused(false);
                          }}
                          className="p-2 hover:bg-slate-800 rounded-lg cursor-pointer flex items-center justify-between text-xs transition-colors"
                        >
                          <div>
                            <span className="font-semibold text-white block">{fac.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {fac.type} · {fac.currentOccupancy}/{fac.totalCapacity} Beds
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-cyan-300">
                            {fac.waterSupplyLiters.toLocaleString()} L
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Incidents */}
                {searchResults.incidents.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase font-mono text-rose-400 font-bold mb-1 flex items-center gap-1.5">
                      <Radio className="w-3 h-3" />
                      <span>CAD Emergency Calls</span>
                    </div>
                    <div className="space-y-1">
                      {searchResults.incidents.map((inc) => (
                        <div
                          key={inc.id}
                          onClick={() => {
                            setSelectedIncident(inc);
                            setActiveTab('incidents');
                            setIsSearchFocused(false);
                          }}
                          className="p-2 hover:bg-slate-800 rounded-lg cursor-pointer flex items-center justify-between text-xs transition-colors"
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[10px] text-rose-400 font-bold">{inc.code}</span>
                              <span className="font-semibold text-white truncate max-w-[200px]">{inc.title}</span>
                            </div>
                            <span className="text-[10px] text-slate-400 font-mono">{inc.address}</span>
                          </div>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300">
                            {inc.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Telemetry Widgets + Actions + Tools */}
      <div className="flex items-center gap-1.5 sm:gap-2.5">
        {/* Mobile Search Button */}
        <button
          onClick={() => setShowMobileSearch(!showMobileSearch)}
          className="lg:hidden p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-lg transition-colors"
          title="Search CAD records"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Live Weather Pill */}
        {weather && (
          <div className="hidden xl:flex items-center gap-2 px-3 py-1 bg-slate-900/90 border border-slate-800 rounded-lg text-xs text-slate-300">
            <Radio className="w-3 h-3 text-emerald-400" />
            <span className="font-mono text-white font-semibold tabular-nums">{weather.current.temp}°C</span>
            <span className="text-slate-500">·</span>
            <span className="text-[11px] text-slate-400">Feels {weather.current.feelsLike}°C</span>
            <span className="text-slate-500">·</span>
            <span className="text-[10px] text-cyan-400 font-mono">Open-Meteo</span>
          </div>
        )}

        {/* Create Incident Button with Role Protection */}
        <button
          onClick={() => {
            if (!hasPermission(2)) {
              setRoleNotice('Action Restricted: Switch role to CAD Dispatcher or Commander to log new emergency incidents.');
              setTimeout(() => setRoleNotice(null), 4000);
              return;
            }
            setIsNewIncidentModalOpen(true);
          }}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-semibold text-xs rounded-lg shadow-lg shadow-red-600/20 transition-all"
        >
          <span>+ Add Incident</span>
        </button>

        {/* Intelligence Panel Drawer Toggle (for < xl viewports) */}
        <button
          onClick={() => setIsRightPanelOpen(!isRightPanelOpen)}
          className="xl:hidden p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-lg transition-colors flex items-center gap-1 text-xs"
          title="Toggle Contextual Telemetry & Intelligence Panel"
        >
          <Activity className="w-4 h-4 text-cyan-400" />
          <span className="hidden sm:inline text-[11px] text-cyan-300 font-mono">Panel</span>
        </button>

        {/* Simulate Threshold Breach Drill Menu */}
        <div className="relative">
          <button
            onClick={() => setShowDrillMenu(!showDrillMenu)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-semibold transition-all shadow-sm"
            title="Simulate live threshold breach alert"
          >
            <AlertOctagon className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Simulate Breach</span>
            <ChevronDown className="w-3 h-3 text-amber-400" />
          </button>

          {showDrillMenu && (
            <div className="absolute right-0 mt-2 w-64 p-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-2 py-1 text-[10px] font-mono font-semibold uppercase text-slate-400 border-b border-slate-800 mb-1 flex items-center justify-between">
                <span>Simulate Risk Breach</span>
                <span className="text-[9px] text-amber-400">Tactical Drill</span>
              </div>
              <button
                onClick={() => {
                  triggerAlertDrill('heat');
                  setShowDrillMenu(false);
                }}
                className="w-full text-left px-2.5 py-2 hover:bg-slate-800 rounded-lg text-xs text-white flex items-center gap-2.5 group transition-colors"
              >
                <div className="w-6 h-6 rounded bg-red-500/20 border border-red-500/30 flex items-center justify-center shrink-0">
                  <Flame className="w-3.5 h-3.5 text-red-400 group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <div className="font-semibold text-red-300">Heatwave Surge (94%)</div>
                  <div className="text-[10px] text-slate-400 font-mono">Downtown Core · LST 38.6°C</div>
                </div>
              </button>
              <button
                onClick={() => {
                  triggerAlertDrill('flood');
                  setShowDrillMenu(false);
                }}
                className="w-full text-left px-2.5 py-2 hover:bg-slate-800 rounded-lg text-xs text-white flex items-center gap-2.5 group transition-colors"
              >
                <div className="w-6 h-6 rounded bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0">
                  <Droplets className="w-3.5 h-3.5 text-blue-400 group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <div className="font-semibold text-blue-300">Flash Flood Surge (92%)</div>
                  <div className="text-[10px] text-slate-400 font-mono">Riverbed Basin · Crest +1.8m</div>
                </div>
              </button>
              <button
                onClick={() => {
                  triggerAlertDrill('water');
                  setShowDrillMenu(false);
                }}
                className="w-full text-left px-2.5 py-2 hover:bg-slate-800 rounded-lg text-xs text-white flex items-center gap-2.5 group transition-colors"
              >
                <div className="w-6 h-6 rounded bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <Droplets className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <div className="font-semibold text-amber-300">Potable Water Deficit</div>
                  <div className="text-[10px] text-slate-400 font-mono">East Slums · 26,000L Deficit</div>
                </div>
              </button>
              <button
                onClick={() => {
                  triggerAlertDrill('capacity');
                  setShowDrillMenu(false);
                }}
                className="w-full text-left px-2.5 py-2 hover:bg-slate-800 rounded-lg text-xs text-white flex items-center gap-2.5 group transition-colors"
              >
                <div className="w-6 h-6 rounded bg-purple-500/20 border border-purple-500/30 flex items-center justify-center shrink-0">
                  <Warehouse className="w-3.5 h-3.5 text-purple-400 group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <div className="font-semibold text-purple-300">Shelter Over-Capacity (96%)</div>
                  <div className="text-[10px] text-slate-400 font-mono">Civic Arena · 2,400 / 2,500</div>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* AI Explain Modal Trigger */}
        <button
          onClick={() => setIsExplainModalOpen(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 rounded-lg text-xs font-semibold transition-all shadow-sm"
          title="Explain active risks with Gemini AI"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">AI Analysis</span>
        </button>

        {/* Urgent Alert Audio Notification Toggle */}
        <button
          onClick={() => {
            const next = !audioAlertsEnabled;
            setAudioAlertsEnabled(next);
            if (next) {
              playAlertChime();
              setRoleNotice('Acoustic chime ENABLED for incoming urgent incidents & breaches.');
            } else {
              setRoleNotice('Acoustic chime MUTED (silent visual alerts only).');
            }
            setTimeout(() => setRoleNotice(null), 3500);
          }}
          className={`p-1.5 rounded-lg border transition-all ${
            audioAlertsEnabled
              ? 'bg-emerald-950/40 hover:bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
              : 'bg-slate-900 hover:bg-slate-800 text-slate-500 border-slate-800'
          }`}
          title={
            audioAlertsEnabled
              ? 'Urgent incident audio alerts: ACTIVE (Click to mute)'
              : 'Urgent incident audio alerts: MUTED (Click to enable)'
          }
        >
          {audioAlertsEnabled ? (
            <Volume2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <VolumeX className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {/* Audio Broadcast Trigger */}
        <button
          onClick={() => {
            if (!hasPermission(3)) {
              setRoleNotice('Action Restricted: Public audio broadcast requires Level 3+ CAD Dispatcher authority.');
              setTimeout(() => setRoleNotice(null), 4000);
              return;
            }
            setIsTTSModalOpen(true);
          }}
          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-lg transition-colors"
          title="Audio Emergency Broadcast (TTS)"
        >
          <Radio className="w-4 h-4 text-amber-400" />
        </button>

        {/* Language Selector */}
        <button
          onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
          className="flex items-center gap-1 px-2 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-medium transition-colors"
          title="Switch language (English / Kannada)"
        >
          <Globe className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-semibold uppercase">{language}</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-lg transition-colors"
          title={t.themeToggle}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-cyan-400" />}
        </button>

        {/* Notifications Center Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-lg transition-colors relative"
            title="Notification Center"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white font-mono text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Drawer */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 p-3 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                <span className="font-bold text-white text-xs">Emergency Alert Notifications</span>
                <span className="text-[11px] text-slate-400 font-mono">{unreadCount} active</span>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`p-2.5 rounded-lg border text-xs transition-colors ${
                      item.read
                        ? 'bg-slate-950/40 border-slate-800/80 text-slate-400'
                        : item.severity === 'CRITICAL'
                        ? 'bg-red-950/20 border-red-500/40 text-slate-200'
                        : 'bg-amber-950/20 border-amber-500/40 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold mb-1">
                      <span className={item.severity === 'CRITICAL' ? 'text-red-400' : 'text-amber-400'}>
                        {item.title}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{item.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 mb-2 leading-relaxed">{item.message}</p>
                    {!item.read && (
                      <button
                        onClick={() => acknowledgeNotification(item.id)}
                        className="flex items-center gap-1 text-[10px] font-semibold text-cyan-400 hover:text-cyan-300"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Acknowledge Alert</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Interactive Operator Role Profile & RBAC Switcher */}
        <div className="relative pl-1 sm:pl-2 border-l border-slate-800">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-2 hover:bg-slate-900 p-1 rounded-lg transition-colors text-left"
            title="Switch User Role & Access Level"
          >
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center text-xs font-bold ${
                currentUser.level === 4
                  ? 'bg-red-950/40 border-red-500/50 text-red-300'
                  : currentUser.level === 3
                  ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-300'
                  : currentUser.level === 2
                  ? 'bg-amber-950/40 border-amber-500/50 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              L{currentUser.level}
            </div>
            <div className="hidden lg:block text-left text-xs leading-tight">
              <div className="font-semibold text-white truncate max-w-[110px]">{currentUser.name}</div>
              <div className="text-[10px] text-cyan-400 font-mono truncate max-w-[110px]">{currentUser.title}</div>
            </div>
            <ChevronDown className="w-3 h-3 text-slate-400 hidden sm:inline" />
          </button>

          {/* Role Switcher Menu */}
          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-72 p-2.5 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
              {/* Google Authentication Box */}
              <div className="p-2.5 bg-slate-950/80 border border-slate-800 rounded-lg mb-2 text-xs">
                {firebaseUser ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-mono">Authenticated Session:</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1 font-mono text-[10px]">
                        <CheckCircle2 className="w-3 h-3" />
                        Google Cloud Auth
                      </span>
                    </div>
                    <div className="text-[12px] text-white font-medium truncate">{firebaseUser.email}</div>
                    <button
                      onClick={() => {
                        logoutUser();
                        setShowRoleMenu(false);
                      }}
                      className="w-full mt-1 px-2.5 py-1.5 bg-rose-950/30 hover:bg-rose-900/40 border border-rose-500/30 text-rose-300 rounded text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <LogOut className="w-3 h-3" />
                      <span>Sign Out Operator</span>
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="text-[11px] text-slate-300 font-medium mb-1.5">
                      Cloud Operator Authentication
                    </div>
                    <button
                      onClick={() => {
                        loginWithGoogle();
                        setShowRoleMenu(false);
                      }}
                      className="w-full px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-cyan-500/20"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Sign In with Google</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="px-2 py-1 text-[10px] font-mono font-semibold uppercase text-slate-400 border-b border-slate-800 mb-1.5 flex items-center justify-between">
                <span>Active CAD Profile</span>
                <span className="text-cyan-400">RBAC Clearance</span>
              </div>
              {(['commander', 'dispatcher', 'logistics', 'citizen'] as UserRole[]).map((r) => {
                const profile = OPERATOR_ROLES[r];
                const isCurrent = currentUser.role === r;

                return (
                  <button
                    key={r}
                    onClick={() => {
                      setCurrentUserRole(r);
                      setShowRoleMenu(false);
                    }}
                    className={`w-full text-left p-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                      isCurrent ? 'bg-cyan-500/15 border border-cyan-500/30 text-white font-bold' : 'hover:bg-slate-800 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="font-semibold">{profile.title}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{profile.name}</div>
                    </div>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-cyan-300">
                      LEVEL {profile.level}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Search Overlay Bar */}
      {showMobileSearch && (
        <div className="lg:hidden absolute top-16 left-0 right-0 bg-[#090D16] border-b border-slate-800 p-3 z-40 animate-in fade-in">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search CAD sectors, shelters, calls..."
              className="w-full pl-9 pr-8 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
            />
            <button
              onClick={() => setShowMobileSearch(false)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
