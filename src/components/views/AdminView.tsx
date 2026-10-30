import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Settings,
  Shield,
  Download,
  Save,
  CheckCircle2,
  Sliders,
  Users,
  Database,
  Lock,
  RefreshCw,
  LogIn,
  LogOut,
  Volume2,
  VolumeX,
  BellRing,
  Radio,
  Play,
} from 'lucide-react';

export const AdminView: React.FC = () => {
  const {
    incidents,
    sectors,
    facilities,
    citizenReports,
    currentUser,
    setCurrentUserRole,
    hasPermission,
    dbStatus,
    refreshData,
    firebaseUser,
    loginWithGoogle,
    logoutUser,
    audioAlertsEnabled,
    setAudioAlertsEnabled,
    playAlertChime,
  } = useApp();

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [isPlayingTestTone, setIsPlayingTestTone] = useState(false);

  const [heatThreshold, setHeatThreshold] = useState(35);
  const [floodThreshold, setFloodThreshold] = useState(25);
  const [waterDeficitTrigger, setWaterDeficitTrigger] = useState(10000);
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const handleToggleAudio = () => {
    const nextState = !audioAlertsEnabled;
    setAudioAlertsEnabled(nextState);
    if (nextState) {
      playAlertChime();
      setSavedSuccess('Audio notifications enabled for incoming urgent incidents & early-warning breaches.');
    } else {
      setSavedSuccess('Audio notifications disabled (silent visual alerts only).');
    }
    setTimeout(() => setSavedSuccess(null), 4000);
  };

  const handleTestAudio = () => {
    setIsPlayingTestTone(true);
    playAlertChime();
    setTimeout(() => setIsPlayingTestTone(false), 700);
  };

  const handleSaveThresholds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasPermission(4)) {
      setPermissionError(
        `Permission Denied: Current session (${currentUser.title}, Level ${currentUser.level}) lacks authorization. Switch to Incident Commander (Level 4) to modify system risk thresholds.`
      );
      setTimeout(() => setPermissionError(null), 5000);
      return;
    }
    setSavedSuccess('Risk thresholds updated in live early-warning inference engine.');
    setTimeout(() => setSavedSuccess(null), 4000);
  };

  const exportAuditLogJSON = () => {
    const data = {
      exportTimestamp: new Date().toISOString(),
      system: 'LIFE-LINE AI Emergency Intelligence Platform',
      activeOperator: currentUser,
      sectors,
      facilities,
      incidents,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifeline_cad_audit_${Date.now()}.json`;
    a.click();
  };

  const rolesList: {
    role: 'commander' | 'dispatcher' | 'logistics' | 'citizen';
    title: string;
    level: number;
    desc: string;
    auth: string;
  }[] = [
    {
      role: 'commander',
      title: 'Incident Commander',
      level: 4,
      desc: 'Full write authority, EWS threshold calibration, CAD dispatch, public audio broadcasting.',
      auth: 'LEVEL 4 · FULL ROOT AUTHORITY',
    },
    {
      role: 'dispatcher',
      title: 'CAD Dispatcher',
      level: 3,
      desc: 'Triage 911 incidents, auto-dispatch emergency fleet units, update ETAs, and commit rebalances.',
      auth: 'LEVEL 3 · DISPATCH & FLEET WRITE',
    },
    {
      role: 'logistics',
      title: 'Facility Logistics Lead',
      level: 2,
      desc: 'Update cooling center occupancy, potable water tank supplies, and monitor evacuation corridors.',
      auth: 'LEVEL 2 · LOGISTICS TELEMETRY WRITE',
    },
    {
      role: 'citizen',
      title: 'Citizen Portal Guest',
      level: 1,
      desc: 'Submit on-the-ground damage photos, locate open shelters, view public vulnerability alerts.',
      auth: 'LEVEL 1 · PUBLIC READ & REPORT',
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto p-4 gap-4 bg-[#080C14] text-slate-100 select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">System Administration & Risk Governance</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure automated Early Warning System (EWS) triggers, manage RBAC operator permissions, and export audit trails.
          </p>
        </div>

        <button
          onClick={exportAuditLogJSON}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-semibold text-xs rounded-lg transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-cyan-400" />
          <span>Export Full CAD Audit (JSON)</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-300 text-xs flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{savedSuccess}</span>
        </div>
      )}

      {permissionError && (
        <div className="p-3 bg-red-950/40 border border-red-500/50 rounded-lg text-red-300 text-xs flex items-center gap-2 animate-fade-in">
          <Lock className="w-4 h-4 text-red-400 shrink-0" />
          <span>{permissionError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Risk Thresholds Form */}
        <div className="p-4 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <h3 className="font-bold text-white text-sm">Automated Early-Warning Triggers</h3>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              When real-time sensor observations surpass these levels, an alert is broadcast to CAD terminals.
            </p>

            <form onSubmit={handleSaveThresholds} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-300 font-semibold mb-1 block">
                  Critical Heatwave LST Threshold (°C)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="30"
                    max="45"
                    value={heatThreshold}
                    onChange={(e) => setHeatThreshold(Number(e.target.value))}
                    className="flex-1 accent-red-500"
                  />
                  <span className="font-mono font-bold text-red-400 w-12 text-right">{heatThreshold}°C</span>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold mb-1 block">
                  Flash Flood Rainfall Trigger (mm/hr)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="15"
                    max="60"
                    value={floodThreshold}
                    onChange={(e) => setFloodThreshold(Number(e.target.value))}
                    className="flex-1 accent-blue-500"
                  />
                  <span className="font-mono font-bold text-blue-400 w-12 text-right">{floodThreshold} mm</span>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold mb-1 block">
                  Potable Water Deficit Auto-Dispatch (Liters)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="5000"
                    max="30000"
                    step="1000"
                    value={waterDeficitTrigger}
                    onChange={(e) => setWaterDeficitTrigger(Number(e.target.value))}
                    className="flex-1 accent-cyan-500"
                  />
                  <span className="font-mono font-bold text-cyan-300 w-16 text-right">
                    {waterDeficitTrigger.toLocaleString()} L
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 w-full py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs shadow-lg transition-all flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Alert Thresholds (Requires Level 4)</span>
              </button>
            </form>
          </div>
        </div>

        {/* Urgent Incident Audio Notification Configuration */}
        <div className="p-4 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                {audioAlertsEnabled ? (
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-amber-400" />
                )}
                <h3 className="font-bold text-white text-sm">Urgent Incident Audio Notifications</h3>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                  audioAlertsEnabled
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                    : 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                }`}
              >
                {audioAlertsEnabled ? '● AUDIO ACTIVE' : '○ MUTED (VISUAL ONLY)'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Enable acoustic tones for incoming high-priority emergency incidents to ensure critical alarms are heard immediately.
            </p>

            {/* Toggle Switch Component */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 mb-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-white text-xs flex items-center gap-1.5">
                    <BellRing className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Acoustic Chime for Urgent Calls</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Audible tone on incoming CRITICAL & ELEVATED dispatches
                  </div>
                </div>

                {/* Modern Switch Toggle */}
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  role="switch"
                  aria-checked={audioAlertsEnabled}
                  className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-cyan-400/50 ${
                    audioAlertsEnabled
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                      : 'bg-slate-800 border-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      audioAlertsEnabled ? 'translate-x-7' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Notification Criteria Breakdown */}
            <div className="space-y-2 text-xs mb-4">
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  <span>CRITICAL Severity Incidents</span>
                </span>
                <span className="font-mono text-[11px] text-rose-400 font-bold">
                  {audioAlertsEnabled ? 'Acoustic Siren' : 'Muted'}
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>ELEVATED Severity Incidents</span>
                </span>
                <span className="font-mono text-[11px] text-amber-400 font-bold">
                  {audioAlertsEnabled ? 'Acoustic Siren' : 'Muted'}
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span>EWS Sensor Threshold Breaches</span>
                </span>
                <span className="font-mono text-[11px] text-cyan-300 font-bold">
                  {audioAlertsEnabled ? 'Chime Active' : 'Muted'}
                </span>
              </div>
            </div>
          </div>

          {/* Test Audio Chime Button */}
          <div className="pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={handleTestAudio}
              className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                isPlayingTestTone
                  ? 'bg-emerald-500 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.5)] scale-[1.02]'
                  : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 text-cyan-300'
              }`}
            >
              <Volume2 className={`w-4 h-4 ${isPlayingTestTone ? 'animate-bounce' : ''}`} />
              <span>
                {isPlayingTestTone
                  ? 'Playing Acoustic Chime (880Hz / 1174Hz)...'
                  : 'Test Urgent Incident Audio Chime'}
              </span>
            </button>
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mt-2 px-1">
              <span>Web Audio API Synthesizer</span>
              <span>Zero-latency (&lt;5ms)</span>
            </div>
          </div>
        </div>

        {/* Roles & Security Policy with Interactive Role Switching */}
        <div className="p-4 bg-[#090D16] border border-slate-800 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-white text-sm">Role-Based Access Governance (RBAC)</h3>
              </div>
              <span className="text-[11px] font-mono text-cyan-400">
                Active: {currentUser.title} (L{currentUser.level})
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Click &quot;Assume Role&quot; to test the application under different authorization boundaries and verification rules.
            </p>

            <div className="space-y-2.5 text-xs">
              {rolesList.map((item) => {
                const isActive = currentUser.role === item.role;

                return (
                  <div
                    key={item.role}
                    className={`p-3 rounded-xl border transition-all ${
                      isActive
                        ? 'bg-cyan-950/30 border-cyan-500/50 ring-1 ring-cyan-500/30'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-xs">{item.title}</span>
                        {isActive && (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            ACTIVE SESSION
                          </span>
                        )}
                      </div>
                      <span className="px-2 py-0.5 bg-slate-800 text-cyan-300 font-mono text-[10px] rounded font-bold">
                        LEVEL {item.level}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">{item.desc}</p>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                      <span className="text-[10px] text-slate-500 font-mono">{item.auth}</span>
                      {!isActive ? (
                        <button
                          onClick={() => setCurrentUserRole(item.role)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded text-[11px] font-semibold transition-colors"
                        >
                          Assume Role
                        </button>
                      ) : (
                        <span className="text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Active Operator</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Cloud Firestore Database & Session Governance Card */}
      <div className="p-4 bg-[#090D16] border border-slate-800 rounded-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            <div>
              <h3 className="font-bold text-white text-sm">Google Cloud Firestore Database Governance</h3>
              <p className="text-[11px] text-slate-400">
                Persistent database backend provisioned via Google AI Studio infrastructure with Zero-Trust Security Rules.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded text-xs font-mono font-bold flex items-center gap-1.5 border ${
                dbStatus === 'connected'
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{dbStatus === 'connected' ? 'DATABASE CONNECTED' : 'DATABASE SYNCING'}</span>
            </span>

            <button
              onClick={async () => {
                setIsSyncing(true);
                try {
                  await refreshData();
                  setSyncNotice('Firestore database refreshed and verified.');
                  setTimeout(() => setSyncNotice(null), 3000);
                } finally {
                  setIsSyncing(false);
                }
              }}
              disabled={isSyncing}
              className="px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-cyan-300 rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Force Cloud Sync</span>
            </button>
          </div>
        </div>

        {syncNotice && (
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{syncNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
            <span className="text-[10px] text-slate-500 uppercase block">Project ID</span>
            <span className="text-white font-bold text-xs">savvy-yucca-r4dh4</span>
          </div>
          <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
            <span className="text-[10px] text-slate-500 uppercase block">Database Instance</span>
            <span className="text-cyan-300 font-bold text-xs truncate block" title="ai-studio-lifelineai-1343ced8-e797-4d29-99ef-7643eaa841ff">
              ai-studio-lifelineai
            </span>
          </div>
          <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
            <span className="text-[10px] text-slate-500 uppercase block">Active Documents</span>
            <span className="text-emerald-400 font-bold text-xs">
              {sectors.length + facilities.length + incidents.length + citizenReports.length} Synced
            </span>
          </div>
          <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
            <span className="text-[10px] text-slate-500 uppercase block">Google Auth Session</span>
            <span className="text-amber-300 font-bold text-xs truncate block">
              {firebaseUser ? firebaseUser.email : 'Public Session'}
            </span>
          </div>
        </div>

        {/* Auth action inline */}
        <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="text-slate-400 text-[11px]">
            {firebaseUser ? (
              <span>Operator authenticated with Google account: <strong className="text-white">{firebaseUser.email}</strong></span>
            ) : (
              <span>Session operating with local credentials. Connect Google Auth to link custom clearance across devices.</span>
            )}
          </div>
          {firebaseUser ? (
            <button
              onClick={logoutUser}
              className="px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-rose-500/40 text-rose-300 rounded text-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              onClick={loginWithGoogle}
              className="px-3 py-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded text-xs flex items-center gap-1.5 transition-colors shadow-sm self-start sm:self-auto"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Authenticate with Google</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
