import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldAlert,
  Database,
  Globe,
  Radio,
  ExternalLink,
  Heart,
  ArrowUp,
} from 'lucide-react';

export const LandingFooter: React.FC = () => {
  const { setActiveTab, setPage, dbStatus } = useApp();

  const handleLaunchTab = (tab: any) => {
    setActiveTab(tab);
    setPage('dashboard');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#040812] border-t border-cyan-500/20 text-slate-400 text-xs">
      {/* Top Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand & Mission (2 cols on lg) */}
          <div className="lg:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 cursor-pointer select-none mb-4" onClick={scrollToTop}>
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#ff2a5f] to-rose-700 flex items-center justify-center shadow-lg shadow-rose-500/30">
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
                <div className="flex flex-col">
                  <div className="flex items-center gap-1 leading-none">
                    <span className="text-xl font-black tracking-tight text-white font-sans">
                      LIFE-LINE
                    </span>
                    <span className="text-xl font-black tracking-tight text-[#ff2a5f] font-sans">
                      AI
                    </span>
                  </div>
                  <span className="text-[9px] uppercase tracking-[0.2em] font-semibold text-slate-400 mt-1">
                    Communities • Safety • Tomorrow
                  </span>
                </div>
              </div>

              <p className="text-slate-400 text-xs leading-relaxed max-w-sm mb-6">
                Next-generation smart city GIS emergency intelligence platform that anticipates climate risks, optimizes emergency resources, and accelerates response coordination.
              </p>

              {/* Firestore sync pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300">
                <Database className="w-3.5 h-3.5 text-cyan-400" />
                <span>Google Cloud Firestore:</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Synchronized
                </span>
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <div>
            <div className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-4">
              Platform Navigation
            </div>
            <ul className="space-y-2.5">
              <li>
                <a href="#hero" className="hover:text-cyan-300 transition-colors">
                  Home Overview
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-cyan-300 transition-colors">
                  How It Works (4 Steps)
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-cyan-300 transition-colors">
                  Key Features
                </a>
              </li>
              <li>
                <a href="#monitoring" className="hover:text-cyan-300 transition-colors">
                  Live Sensor Ingestion
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-cyan-300 transition-colors">
                  About & Impact Stats
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-cyan-300 transition-colors">
                  Emergency Dispatch Contacts
                </a>
              </li>
            </ul>
          </div>

          {/* Operational CAD Views */}
          <div>
            <div className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-4">
              CAD Command Views
            </div>
            <ul className="space-y-2.5">
              <li>
                <button
                  onClick={() => handleLaunchTab('overview')}
                  className="hover:text-cyan-300 transition-colors text-left"
                >
                  Unified CAD Overview
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLaunchTab('live-map')}
                  className="hover:text-cyan-300 transition-colors text-left"
                >
                  Interactive GIS Digital Twin
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLaunchTab('vulnerability')}
                  className="hover:text-cyan-300 transition-colors text-left"
                >
                  Vulnerability Heat Matrix
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLaunchTab('resources')}
                  className="hover:text-cyan-300 transition-colors text-left"
                >
                  Simplex Resource Dispatcher
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLaunchTab('routes')}
                  className="hover:text-cyan-300 transition-colors text-left"
                >
                  Route Accessibility Engine
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLaunchTab('citizen')}
                  className="hover:text-cyan-300 transition-colors text-left"
                >
                  Citizen Hazard Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Data & Telemetry Ingestion */}
          <div>
            <div className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-4">
              Telemetry Ingestion
            </div>
            <ul className="space-y-2.5 font-mono text-[11px] text-slate-400">
              <li>Open-Meteo Weather API</li>
              <li>Landsat-9 Thermal Infrared LST</li>
              <li>USGS & Bow River Hydro Gauges</li>
              <li>Municipal CAD Dispatches</li>
              <li>CAP v1.2 Compliant Sirens</li>
            </ul>

            <button
              onClick={scrollToTop}
              className="mt-6 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5 text-cyan-400" />
              <span>Back to Top</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800/80 px-4 sm:px-8 py-6 bg-[#03060E]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            © 2026 LIFE-LINE AI • Communities • Safety • Tomorrow. Built for high-reliability municipal disaster coordination.
          </div>
          <div className="flex items-center gap-6">
            <span>Privacy Standard: Zero-PHI</span>
            <span>Security: ABAC Rules Enforced</span>
            <span>Calgary Met Region</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
