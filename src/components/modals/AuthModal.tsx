import React, { useState } from 'react';
import { useApp, OPERATOR_ROLES } from '../../context/AppContext';
import { UserRole } from '../../types';
import {
  ShieldAlert,
  LogIn,
  LogOut,
  CheckCircle2,
  Lock,
  UserCheck,
  Database,
  X,
  ArrowRight,
  Radio,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const {
    currentUser,
    setCurrentUserRole,
    firebaseUser,
    dbStatus,
    loginWithGoogle,
    logoutUser,
    isAuthLoading,
    setPage,
    setActiveTab,
  } = useApp();

  const [authError, setAuthError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    try {
      setAuthError(null);
      await loginWithGoogle();
    } catch (err: any) {
      setAuthError(err.message || 'Google authentication failed');
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    setCurrentUserRole(role);
  };

  const handleLaunchDashboard = () => {
    onClose();
    setActiveTab('overview');
    setPage('dashboard');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#0B132B] border border-cyan-500/30 rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,210,255,0.2)] overflow-hidden text-slate-100 p-6 sm:p-7">
        {/* Glow corner accents */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#ff2a5f]/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-cyan-500/15 blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ff2a5f] to-rose-700 flex items-center justify-center shadow-lg shadow-rose-500/30">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-white">LIFE-LINE AI Access</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                  Secure Portal
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Authenticate via Google or select an operational CAD role
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Database Status Banner */}
        <div className="my-4 p-3 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-300">Firestore Cloud Database:</span>
            <span className="font-mono text-emerald-400 font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Connected & Synchronized
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-500">Live GCP</span>
        </div>

        {/* Google Authentication Box */}
        <div className="mb-6 p-4 rounded-xl bg-slate-900/60 border border-slate-800/90">
          <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 font-mono flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Google Workspace / Firebase Auth</span>
          </div>

          {firebaseUser ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {firebaseUser.photoURL ? (
                  <img
                    src={firebaseUser.photoURL}
                    alt={firebaseUser.displayName || 'User'}
                    className="w-10 h-10 rounded-full border border-cyan-500/40"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-cyan-900/50 border border-cyan-500/40 flex items-center justify-center font-bold text-cyan-300">
                    {firebaseUser.email?.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="font-bold text-sm text-white">
                    {firebaseUser.displayName || 'Authenticated Operator'}
                  </div>
                  <div className="text-xs text-slate-400 font-mono">{firebaseUser.email}</div>
                </div>
              </div>
              <button
                onClick={logoutUser}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-semibold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div>
              <p className="text-xs text-slate-400 mb-3">
                Sign in with your Google account to automatically record dispatches and save hazard reports to Cloud Firestore.
              </p>
              <button
                onClick={handleGoogleLogin}
                disabled={isAuthLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm rounded-xl transition-all shadow-md disabled:opacity-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>{isAuthLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
              </button>
            </div>
          )}

          {authError && (
            <div className="mt-2 text-xs text-rose-400 bg-rose-950/40 border border-rose-800/60 p-2 rounded-lg">
              {authError}
            </div>
          )}
        </div>

        {/* Fast Operational CAD Role Switcher */}
        <div>
          <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 font-mono flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Operational CAD Roles (Demo Access)</span>
            </span>
            <span className="text-[10px] text-slate-500 lowercase font-normal">click to switch</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-6">
            {(Object.keys(OPERATOR_ROLES) as UserRole[]).map((roleKey) => {
              const role = OPERATOR_ROLES[roleKey];
              const isSelected = currentUser.role === roleKey;
              return (
                <button
                  key={roleKey}
                  onClick={() => handleRoleSelect(roleKey)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-400/80 shadow-[0_0_15px_rgba(0,210,255,0.2)]'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{role.name}</span>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                  </div>
                  <div className="text-[11px] text-cyan-300/80 mt-0.5">{role.title}</div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1 flex items-center justify-between">
                    <span>{role.callsign}</span>
                    <span className="text-slate-500">Tier {role.level}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleLaunchDashboard}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-[#ff2a5f] to-rose-600 hover:from-[#ff3d70] hover:to-rose-500 text-white font-bold text-sm rounded-xl shadow-[0_0_25px_rgba(255,42,95,0.4)] transition-all hover:scale-[1.02] active:scale-95"
        >
          <span>Enter Live Command Center</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
