import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EmergencyMode } from '../../types';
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
    setIsExplainModalOpen,
    setIsTTSModalOpen,
    setIsNewIncidentModalOpen,
    setPage,
    t,
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const modes: EmergencyMode[] = ['Normal', 'Elevated', 'Disaster', 'Evacuation'];

  return (
    <header className="h-16 px-4 bg-[#090D16] border-b border-slate-800 flex items-center justify-between gap-4 select-none z-30 shrink-0">
      {/* Left: Brand + Mode Switcher */}
      <div className="flex items-center gap-4">
        {/* Brand Lockup */}
        <div
          onClick={() => setPage('landing')}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
          title="Return to Public Landing Page"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-amber-600 flex items-center justify-center shadow-lg shadow-red-500/20 group-hover:scale-105 transition-transform">
            <ShieldAlert className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight text-white font-sans">LIFE-LINE</span>
              <span className="px-1 py-0.2 bg-cyan-500/20 text-cyan-300 font-mono text-[10px] font-bold rounded border border-cyan-500/30">
                AI
              </span>
            </div>
          </div>
        </div>

        {/* Emergency Mode Segmented Bar (styled after CrisisOps screenshot) */}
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
      </div>

      {/* Center: Global CAD Search Bar */}
      <div className="flex-1 max-w-md hidden lg:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-900/90 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Telemetry Widgets + Actions + Tools */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Live Weather Pill (Real Open-Meteo) */}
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

        {/* Create Incident Button */}
        <button
          onClick={() => setIsNewIncidentModalOpen(true)}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-semibold text-xs rounded-lg shadow-lg shadow-red-600/20 transition-all"
        >
          <span>+ Add Incident</span>
        </button>

        {/* AI Explain Modal Trigger */}
        <button
          onClick={() => setIsExplainModalOpen(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 rounded-lg text-xs font-semibold transition-all shadow-sm"
          title="Explain active risks with Gemini AI"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">AI Analysis</span>
        </button>

        {/* Audio Broadcast Trigger */}
        <button
          onClick={() => setIsTTSModalOpen(true)}
          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-lg transition-colors"
          title="Audio Emergency Broadcast (TTS)"
        >
          <Volume2 className="w-4 h-4 text-amber-400" />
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
            <div className="absolute right-0 mt-2 w-80 sm:w-96 p-3 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                <span className="font-bold text-white text-xs">Emergency Alert Notifications</span>
                <span className="text-[11px] text-slate-400">{unreadCount} active</span>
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

        {/* Operator Profile Badge */}
        <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-800">
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-cyan-300">
            CH
          </div>
          <div className="hidden md:block text-left text-xs leading-tight">
            <div className="font-semibold text-white">Cmdr. Harris</div>
            <div className="text-[10px] text-slate-400 font-mono">Dispatch 01</div>
          </div>
        </div>
      </div>
    </header>
  );
};
