import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Shield,
  Brain,
  Users,
  Heart,
  ArrowRight,
  Compass,
  AlertTriangle,
  Radio,
  Boxes,
  Activity,
  Layers,
  MapPin,
  TrendingUp,
  Sparkles,
} from 'lucide-react';

interface HeroSectionProps {
  onOpenAuth: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenAuth }) => {
  const { setActiveTab, setPage, sectors, facilities, incidents, weather } = useApp();

  const [activeAlertZone, setActiveAlertZone] = useState<'flood' | 'heat'>('flood');
  const [pulseCount, setPulseCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPulseCount((prev) => (prev + 1) % 60);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLaunchDashboard = (tab: any = 'overview') => {
    setActiveTab(tab);
    setPage('dashboard');
  };

  const handleScrollToProcess = () => {
    const element = document.getElementById('how-it-works');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Live calculated metrics
  const totalCommunities = 248;
  const atRiskCount = sectors.filter((s) => s.category === 'Critical' || s.category === 'Elevated').length * 4;
  const availableResources = facilities.reduce((sum, f) => sum + (f.totalCapacity - f.currentOccupancy), 0);
  const activeTeams = 24;

  return (
    <section id="hero" className="relative min-h-[90vh] px-4 sm:px-8 pt-10 pb-20 overflow-hidden flex flex-col justify-center">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-tr from-cyan-600/10 via-blue-600/10 to-transparent rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] bg-gradient-to-bl from-[#ff2a5f]/15 via-rose-600/10 to-transparent rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute inset-0 bg-grid-tactical pointer-events-none opacity-40" />

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10">
        {/* LEFT COLUMN: Headlines, Call to actions, and feature chips */}
        <div className="lg:col-span-6 flex flex-col items-start text-left">
          {/* Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0A1633]/90 border border-cyan-400/40 text-cyan-300 text-xs font-semibold shadow-[0_0_15px_rgba(0,210,255,0.2)] mb-8">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400" />
            </span>
            <span className="tracking-wide">AI-Powered Community Intelligence</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-black text-white tracking-tight leading-[1.08] mb-6">
            Predict Risk. <br />
            Connect Resources. <br />
            <span className="text-[#ff2a5f] drop-shadow-[0_0_20px_rgba(255,42,95,0.4)]">Protect</span> Communities.
          </h1>

          {/* Description */}
          <p className="text-base sm:text-lg text-slate-300/90 max-w-xl leading-relaxed mb-9 font-normal">
            LIFE-LINE AI uses artificial intelligence to assess community vulnerabilities, predict risks and connect people with the right resources — faster, smarter and more effectively.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 mb-12 w-full sm:w-auto">
            {/* Primary Crimson Button */}
            <button
              onClick={() => handleLaunchDashboard('overview')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-full text-sm font-bold text-white bg-gradient-to-r from-[#ff2a5f] via-[#f43f5e] to-[#e11d48] shadow-[0_0_25px_rgba(255,42,95,0.45)] hover:shadow-[0_0_35px_rgba(255,42,95,0.7)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2.5 group"
            >
              <Sparkles className="w-4 h-4 text-white group-hover:rotate-12 transition-transform" />
              <span>Explore Live Dashboard</span>
            </button>

            {/* Secondary Glass Button */}
            <button
              onClick={handleScrollToProcess}
              className="w-full sm:w-auto px-7 py-3.5 rounded-full text-sm font-bold text-slate-200 hover:text-white bg-[#0A1633]/80 hover:bg-[#0E204A] border border-cyan-400/40 hover:border-cyan-300 shadow-[0_0_15px_rgba(0,210,255,0.15)] transition-all flex items-center justify-center gap-2.5"
            >
              <Compass className="w-4 h-4 text-cyan-400" />
              <span>Discover How It Works</span>
            </button>
          </div>

          {/* Quick Feature Badges (4 Chips matching the reference image) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 w-full pt-4 border-t border-slate-800/80">
            {/* Badge 1 */}
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/40 border border-slate-800/60 hover:border-cyan-500/40 transition-colors">
              <div className="w-9 h-9 rounded-full bg-cyan-950/60 border border-cyan-400/40 flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-[11px] font-semibold text-slate-300 leading-tight">
                Real-Time Risk Monitoring
              </div>
            </div>

            {/* Badge 2 */}
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/40 border border-slate-800/60 hover:border-blue-500/40 transition-colors">
              <div className="w-9 h-9 rounded-full bg-blue-950/60 border border-blue-400/40 flex items-center justify-center shrink-0">
                <Brain className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-[11px] font-semibold text-slate-300 leading-tight">
                AI-Powered Predictions
              </div>
            </div>

            {/* Badge 3 */}
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/40 border border-slate-800/60 hover:border-cyan-500/40 transition-colors">
              <div className="w-9 h-9 rounded-full bg-cyan-950/60 border border-cyan-400/40 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4 text-cyan-300" />
              </div>
              <div className="text-[11px] font-semibold text-slate-300 leading-tight">
                Stronger Communities
              </div>
            </div>

            {/* Badge 4 */}
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/40 border border-slate-800/60 hover:border-rose-500/40 transition-colors">
              <div className="w-9 h-9 rounded-full bg-rose-950/60 border border-rose-400/40 flex items-center justify-center shrink-0">
                <Heart className="w-4 h-4 text-[#ff2a5f]" />
              </div>
              <div className="text-[11px] font-semibold text-slate-300 leading-tight">
                Safer Tomorrow
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Emergency responder background + Floating tactical cards */}
        <div className="lg:col-span-6 relative flex items-center justify-center">
          {/* Main Visual Wrapper */}
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-3xl overflow-hidden border border-cyan-500/30 bg-[#060D1E] shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
            {/* Background Paramedic / Fleet Artwork */}
            <img
              src="/assets/aistudio/LIFE-LINE_AI_Community_Intelligence_Dashboard_06cce473.png"
              alt="LIFE-LINE AI Emergency Operations"
              className="absolute inset-0 w-full h-full object-cover object-top opacity-70 filter contrast-110 saturate-125"
            />
            {/* Dark vignette gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070B14]/80 via-transparent to-[#070B14]/70" />

            {/* Interactive Overlay: Floating Community Risk Map Card */}
            <div className="absolute top-4 left-4 right-28 sm:right-36 bottom-6 rounded-2xl bg-[#091329]/85 backdrop-blur-xl border border-cyan-400/40 shadow-[0_15px_35px_rgba(0,0,0,0.6)] p-3.5 flex flex-col justify-between overflow-hidden">
              {/* Header inside Map Card */}
              <div className="flex items-center justify-between pb-2 border-b border-cyan-500/20">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping-subtle" />
                  <span className="text-xs font-bold text-white tracking-wide">Community Risk Map</span>
                </div>
                <button
                  onClick={() => handleLaunchDashboard('live-map')}
                  className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-0.5"
                >
                  <span>Expand</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {/* Tactical Tactical Grid Graphic & Radar Pulse Area */}
              <div className="relative flex-1 my-2 rounded-xl bg-[#050C1C] border border-cyan-500/20 overflow-hidden flex items-center justify-center">
                {/* SVG Tactical Radar Grid */}
                <svg className="absolute inset-0 w-full h-full text-cyan-500/20" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <radialGradient id="radar-glow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#00d2ff" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#00d2ff" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#radar-glow)" />
                  {/* Concentric rings */}
                  <circle cx="50%" cy="50%" r="20%" fill="none" stroke="currentColor" strokeDasharray="2 3" />
                  <circle cx="50%" cy="50%" r="40%" fill="none" stroke="currentColor" strokeWidth="0.8" />
                  <circle cx="50%" cy="50%" r="65%" fill="none" stroke="currentColor" strokeDasharray="3 4" />
                  {/* Crosshairs */}
                  <line x1="50%" y1="0" x2="50%" y2="100%" stroke="currentColor" strokeWidth="0.8" />
                  <line x1="0" y1="50%" x2="100%" y2="50%" stroke="currentColor" strokeWidth="0.8" />
                </svg>

                {/* Simulated Nodes & Pins */}
                <div className="absolute top-[28%] left-[22%] flex items-center justify-center">
                  <span className="absolute w-6 h-6 rounded-full bg-cyan-400/20 animate-ping" />
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#38bdf8]" />
                </div>
                <div className="absolute top-[68%] left-[35%] flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_6px_#60a5fa]" />
                </div>
                <div className="absolute top-[35%] right-[25%] flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_#38bdf8]" />
                </div>

                {/* Pulsing Red Alert Area: "High Risk Area / Flood Alert • 2.4 km" */}
                <div className="absolute bottom-[24%] right-[20%] flex flex-col items-center">
                  {/* Pulsing Concentric Red Rings */}
                  <div className="relative flex items-center justify-center mb-1">
                    <span className="absolute w-12 h-12 rounded-full bg-rose-500/30 animate-ping" />
                    <span className="absolute w-8 h-8 rounded-full bg-rose-500/40" />
                    <div className="w-3.5 h-3.5 rounded-full bg-[#ff2a5f] shadow-[0_0_12px_#ff2a5f]" />
                  </div>

                  {/* Red Floating Card Callout */}
                  <div className="px-3 py-1.5 rounded-lg bg-rose-950/90 border border-rose-500/60 shadow-[0_0_18px_rgba(255,42,95,0.5)] flex items-center gap-1.5 backdrop-blur-md">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#ff2a5f]" />
                    <div className="text-left">
                      <div className="text-[10px] font-extrabold text-white leading-tight">High Risk Area</div>
                      <div className="text-[9px] font-mono text-rose-300">Flood Alert • 2.4 km</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Live Updates Feed */}
              <div className="pt-2 border-t border-cyan-500/20 flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <Radio className="w-3 h-3 text-cyan-400" />
                  <span>Live Updates</span>
                </div>
                <div className="space-y-1 text-[11px]">
                  <div className="flex items-center justify-between text-slate-200">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span className="truncate">Emergency team dispatched to Flood Zone A</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">2 min ago</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-200">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                      <span className="truncate">Medical supplies delivered to Community 12</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">8 min ago</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-200">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      <span className="truncate">Weather alert: Heavy rainfall expected</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">12 min ago</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Live Status Card (Vertical widget on the right) */}
            <div className="absolute top-4 right-4 w-28 sm:w-36 bottom-6 rounded-2xl bg-[#091329]/90 backdrop-blur-xl border border-cyan-400/40 shadow-[0_15px_35px_rgba(0,0,0,0.6)] p-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-white mb-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Live</span>
                </div>
                <div className="text-[9px] font-mono text-slate-400 mb-3">Last updated: 2 min ago</div>

                {/* 4 Stats */}
                <div className="space-y-3">
                  {/* Stat 1 */}
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      <Users className="w-3 h-3 text-blue-400" />
                      <span>Total Communities</span>
                    </div>
                    <div className="text-sm font-extrabold font-mono text-white mt-0.5">
                      {totalCommunities}
                    </div>
                  </div>

                  {/* Stat 2 */}
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      <AlertTriangle className="w-3 h-3 text-[#ff2a5f]" />
                      <span>At Risk</span>
                    </div>
                    <div className="text-sm font-extrabold font-mono text-[#ff2a5f] mt-0.5">
                      {atRiskCount}
                    </div>
                  </div>

                  {/* Stat 3 */}
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      <Boxes className="w-3 h-3 text-cyan-400" />
                      <span>Resources Available</span>
                    </div>
                    <div className="text-sm font-extrabold font-mono text-white mt-0.5">
                      {availableResources > 0 ? availableResources : 186}
                    </div>
                  </div>

                  {/* Stat 4 */}
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      <Activity className="w-3 h-3 text-cyan-400" />
                      <span>Response Teams</span>
                    </div>
                    <div className="text-sm font-extrabold font-mono text-white mt-0.5">
                      {activeTeams}
                    </div>
                  </div>
                </div>
              </div>

              {/* Angled handwritten note at the bottom */}
              <div className="pt-2 border-t border-cyan-500/20 text-center">
                <div className="font-script text-xs sm:text-sm text-cyan-300 font-bold -rotate-6 transform drop-shadow-[0_0_8px_rgba(0,210,255,0.6)]">
                  Smarter Response, Stronger Communities
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
