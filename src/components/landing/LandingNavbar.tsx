import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Menu,
  X,
  Radio,
  Globe,
  Sun,
  Moon,
  LogIn,
  UserCheck,
  Sparkles,
} from 'lucide-react';

interface LandingNavbarProps {
  onOpenAuth: () => void;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({ onOpenAuth }) => {
  const {
    setPage,
    setActiveTab,
    language,
    setLanguage,
    theme,
    toggleTheme,
    firebaseUser,
    currentUser,
    dbStatus,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('Home');

  const navLinks = [
    { label: 'Home', href: '#hero' },
    { label: 'Dashboard', href: '#dashboard', isDashboard: true },
    { label: 'About', href: '#about' },
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Contact', href: '#contact' },
  ];

  const handleNavClick = (link: typeof navLinks[0]) => {
    setActiveNav(link.label);
    setMobileMenuOpen(false);

    if (link.isDashboard) {
      setActiveTab('overview');
      setPage('dashboard');
      return;
    }

    const target = document.querySelector(link.href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLaunchDashboard = () => {
    setActiveTab('overview');
    setPage('dashboard');
  };

  return (
    <header className="sticky top-0 z-40 h-20 px-4 sm:px-8 bg-[#070B14]/85 backdrop-blur-xl border-b border-cyan-500/15 flex items-center justify-between transition-all">
      {/* Brand Logo & Tagline */}
      <div
        className="flex items-center gap-3 cursor-pointer select-none group"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        {/* Heartbeat pulse badge */}
        <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-[#ff2a5f] to-rose-700 flex items-center justify-center shadow-[0_0_20px_rgba(255,42,95,0.4)] group-hover:shadow-[0_0_25px_rgba(255,42,95,0.6)] transition-all">
          <svg
            className="w-5 h-5 text-white"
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
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-[#070B14] animate-ping-subtle" />
        </div>

        {/* Brand Name & Subtitle */}
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 leading-none">
            <span className="text-xl sm:text-2xl font-black tracking-tight text-white font-sans">
              LIFE-LINE
            </span>
            <span className="text-xl sm:text-2xl font-black tracking-tight text-[#ff2a5f] font-sans">
              AI
            </span>
          </div>
          <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-slate-400 mt-1">
            Communities • Safety • Tomorrow
          </span>
        </div>
      </div>

      {/* Center Desktop Navigation */}
      <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold">
        {navLinks.map((link) => {
          const isActive = activeNav === link.label;
          return (
            <button
              key={link.label}
              onClick={() => handleNavClick(link)}
              className={`relative py-1 transition-colors ${
                isActive
                  ? 'text-white font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <span>{link.label}</span>
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#ff2a5f] rounded-full shadow-[0_0_8px_#ff2a5f]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right Controls: Live System, Login, Get Started */}
      <div className="hidden sm:flex items-center gap-4">
        {/* Live System Indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/80 border border-slate-800 rounded-full text-xs font-medium text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
          <span className="font-semibold text-white">Live System</span>
        </div>

        {/* Login Button (Opens AuthModal) */}
        <button
          onClick={onOpenAuth}
          className="px-5 py-2 rounded-full text-xs font-semibold text-slate-200 hover:text-white bg-[#0B132B]/80 hover:bg-[#0F1B3B] border border-cyan-500/30 hover:border-cyan-400 transition-all shadow-[0_0_15px_rgba(0,210,255,0.1)] flex items-center gap-1.5"
        >
          {firebaseUser ? (
            <>
              <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span className="truncate max-w-[100px]">{currentUser.name.split(' ')[0]}</span>
            </>
          ) : (
            <>
              <LogIn className="w-3.5 h-3.5 text-cyan-400" />
              <span>Login</span>
            </>
          )}
        </button>

        {/* Get Started Button (Bright Crimson Accent) */}
        <button
          onClick={handleLaunchDashboard}
          className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff2a5f] to-[#e60049] hover:from-[#ff3d70] hover:to-[#ff1a55] transition-all shadow-[0_0_20px_rgba(255,42,95,0.4)] hover:shadow-[0_0_28px_rgba(255,42,95,0.6)] hover:scale-105 active:scale-95 flex items-center gap-1.5"
        >
          <span>Get Started</span>
        </button>
      </div>

      {/* Mobile Menu Toggle Button */}
      <div className="flex lg:hidden items-center gap-2">
        <button
          onClick={onOpenAuth}
          className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
          title="Login / Profile"
        >
          <LogIn className="w-4 h-4 text-cyan-400" />
        </button>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="absolute top-20 left-0 right-0 bg-[#070B14]/98 border-b border-cyan-500/20 backdrop-blur-2xl p-6 flex flex-col gap-4 lg:hidden shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-semibold text-white">Live System Connected</span>
            </div>
            <span className="text-[11px] font-mono text-cyan-400">Calgary EOC</span>
          </div>

          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => handleNavClick(link)}
                className="text-left py-2.5 px-3 rounded-lg text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-900/60 transition-colors flex items-center justify-between"
              >
                <span>{link.label}</span>
                {activeNav === link.label && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ff2a5f]" />
                )}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth();
              }}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-slate-200 bg-slate-900 border border-slate-700 flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4 text-cyan-400" />
              <span>{firebaseUser ? 'Manage Account / Roles' : 'Sign In with Google'}</span>
            </button>
            <button
              onClick={handleLaunchDashboard}
              className="w-full py-3 rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-[#ff2a5f] to-[#e60049] shadow-lg shadow-rose-500/30 flex items-center justify-center gap-2"
            >
              <span>Explore Live Dashboard</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
