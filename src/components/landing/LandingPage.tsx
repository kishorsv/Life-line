import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Map,
  Activity,
  Warehouse,
  Compass,
  Radio,
  FileCheck,
  TrendingUp,
  Droplets,
  Flame,
  Zap,
  Globe,
  Sun,
  Moon,
  ExternalLink,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { GISMap } from '../gis/GISMap';

export const LandingPage: React.FC = () => {
  const {
    setPage,
    setActiveTab,
    weather,
    language,
    setLanguage,
    theme,
    toggleTheme,
    sectors,
    facilities,
    incidents,
    t,
  } = useApp();

  const handleLaunch = (tab: any = 'overview') => {
    setActiveTab(tab);
    setPage('dashboard');
  };

  const featureCards = [
    {
      title: 'Predictive Vulnerability Mapping',
      desc: 'Layered thermal infrared and stormwater inundation grids anticipating micro-climate hotspots before casualties occur.',
      icon: <Activity className="w-5 h-5 text-red-400" />,
      tab: 'vulnerability',
      actionLabel: 'Inspect Heat Matrix',
    },
    {
      title: 'Emergency Resource Gap Intelligence',
      desc: 'Dynamic matching of vulnerable populations against real-time potable water reserves, shelter beds, and backup generators.',
      icon: <Warehouse className="w-5 h-5 text-cyan-400" />,
      tab: 'resources',
      actionLabel: 'View Facilities Network',
    },
    {
      title: 'Response Resource Pre-Positioning',
      desc: 'Mathematical optimization allocating water tankers and mobile generators to frontline staging hubs based on demand forecasts.',
      icon: <TrendingUp className="w-5 h-5 text-emerald-400" />,
      tab: 'resources',
      actionLabel: 'Run Allocation Engine',
    },
    {
      title: 'Interactive What-If Simulation',
      desc: 'Adjust heatwave severity, rainfall cloudbursts, and power substation blackouts to simulate cascading urban stress.',
      icon: <Flame className="w-5 h-5 text-amber-400" />,
      tab: 'what-if',
      actionLabel: 'Launch Scenario Lab',
    },
    {
      title: 'Facility Accessibility Analysis',
      desc: 'Continuous clearance tracking across bridges and flooded underpasses to calculate realistic fleet dispatch response times.',
      icon: <Compass className="w-5 h-5 text-blue-400" />,
      tab: 'routes',
      actionLabel: 'Check Corridors',
    },
    {
      title: 'Explainable AI Recommendations',
      desc: 'Transparent grounding on physical sensor observations, Landsat-9 thermal data, and hydrometric river gauge telemetry.',
      icon: <Sparkles className="w-5 h-5 text-purple-400" />,
      tab: 'overview',
      actionLabel: 'Explore Explainability',
    },
  ];

  return (
    <div className="min-h-screen bg-[#080C14] text-slate-100 flex flex-col font-sans select-none antialiased">
      {/* 1. TOP NAVIGATION (Strict 3-zone contract as per frontend-design) */}
      <header className="sticky top-0 z-40 h-16 px-6 bg-[#080C14]/90 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <div className="flex items-center gap-2.5 cursor-pointer shrink-0" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-amber-600 flex items-center justify-center shadow-lg shadow-red-500/20">
            <ShieldAlert className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white whitespace-nowrap">
            LIFE-LINE <span className="text-cyan-400 font-mono text-xs ml-0.5">AI</span>
          </span>
        </div>

        {/* Zone 2: 4-5 Nav Links */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-400">
          <a href="#intelligence-preview" className="hover:text-white transition-colors whitespace-nowrap">
            {t.liveIntelligence}
          </a>
          <a href="#how-it-works" className="hover:text-white transition-colors whitespace-nowrap">
            {t.howItWorks}
          </a>
          <a href="#features" className="hover:text-white transition-colors whitespace-nowrap">
            {t.solutions}
          </a>
          <a href="#problem-solution" className="hover:text-white transition-colors whitespace-nowrap">
            {t.about}
          </a>
        </nav>

        {/* Zone 3: Controls & Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Language Switcher */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span className="uppercase">{language}</span>
          </button>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:text-white transition-colors"
            title={t.themeToggle}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-cyan-400" />}
          </button>

          {/* Launch Command Center Button */}
          <button
            onClick={() => handleLaunch('overview')}
            className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg shadow-lg shadow-cyan-500/25 transition-all whitespace-nowrap"
          >
            <span>{t.launchCommandCenter}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative px-6 pt-12 pb-16 max-w-7xl mx-auto w-full flex flex-col items-center text-center">
        {/* Live Status Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-900/80 border border-slate-800 rounded-full text-xs text-slate-300 mb-6 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-semibold text-white">{t.liveStatus}</span>
          <span className="text-slate-600">·</span>
          <span className="font-mono text-[11px] text-cyan-400">Calgary Met Region CAD Telemetry Active</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl leading-[1.1] mb-6">
          Predict Risk. <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-300 to-cyan-400">Protect Communities.</span> Save Time.
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed mb-8">
          {t.subTagline}
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          <button
            onClick={() => handleLaunch('overview')}
            className="flex items-center gap-2 px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm rounded-xl shadow-xl shadow-cyan-500/20 transition-all hover:scale-105"
          >
            <span>{t.launchCommandCenter}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <a
            href="#intelligence-preview"
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-800 rounded-xl text-sm font-semibold transition-all"
          >
            <span>{t.exploreLiveIntelligence}</span>
          </a>
        </div>

        {/* Embedded Interactive Command Center Preview (Inspired by Prepared screenshot) */}
        <div className="w-full rounded-2xl border border-slate-800 bg-[#090D16] p-2 sm:p-4 shadow-2xl relative overflow-hidden text-left">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80 px-2">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-amber-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-500/80"></span>
              <span className="text-xs font-mono text-slate-400 ml-2">GIS Command Surface · Live Operational Feed</span>
            </div>
            <button
              onClick={() => handleLaunch('overview')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              <span>Full Screen View</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          <div className="h-[480px] w-full rounded-xl overflow-hidden border border-slate-800/80 relative">
            <GISMap />
          </div>
        </div>
      </section>

      {/* 3. LIVE INTELLIGENCE PREVIEW (Telemetry & Incident Stream) */}
      <section id="intelligence-preview" className="px-6 py-16 bg-[#090D16] border-y border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-semibold">
                Live Sensor Ingestion
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
                Real-Time Environmental & CAD Signals
              </h2>
            </div>
            <div className="text-xs text-slate-400 font-mono">
              Source: Open-Meteo API & Municipal CAD Telemetry
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Weather Box */}
            <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Ambient Air Temp</span>
                <Flame className="w-4 h-4 text-red-400" />
              </div>
              <div className="text-2xl font-bold font-mono text-white mt-1">
                {weather?.current.temp ?? 34.2}°C
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono">
                Feels like {weather?.current.feelsLike ?? 37.8}°C · Humidity {weather?.current.humidity ?? 46}%
              </div>
            </div>

            {/* Precipitation & Flood */}
            <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Bow River Gauge</span>
                <Droplets className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-2xl font-bold font-mono text-blue-400 mt-1">+1.8m Crest</div>
              <div className="text-[11px] text-amber-400 mt-1 font-mono">Level 2 Flood Warning Active</div>
            </div>

            {/* Shelter Occupancy */}
            <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Shelter Bed Capacity</span>
                <Warehouse className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-2xl font-bold font-mono text-white mt-1">73% Full</div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono">
                {facilities.reduce((s, f) => s + f.currentOccupancy, 0)} of {facilities.reduce((s, f) => s + f.totalCapacity, 0)} Beds Occupied
              </div>
            </div>

            {/* CAD Stream */}
            <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Dispatched Units</span>
                <Radio className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">5 Fleet Active</div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono">
                Average Travel Time: 8.4 mins
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. IMPACT METRICS SECTION */}
      <section className="px-6 py-12 max-w-7xl mx-auto w-full border-b border-slate-800/80">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono">182,100</div>
            <div className="text-xs text-slate-400 mt-1">Population Continuously Monitored</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-cyan-400 font-mono">5 Sectors</div>
            <div className="text-xs text-slate-400 mt-1">Active Urban Heat & Flood Zones</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-mono">7 Hubs</div>
            <div className="text-xs text-slate-400 mt-1">Cooling & Emergency Shelter Depots</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-amber-400 font-mono">18.4m</div>
            <div className="text-xs text-slate-400 mt-1">Early Warning Detection Lead Time</div>
          </div>
        </div>
      </section>

      {/* 5. PROBLEM & SOLUTION SECTION */}
      <section id="problem-solution" className="px-6 py-16 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-semibold">
            The Emergency Coordination Gap
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Why Traditional Crisis Response Falls Behind
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            During concurrent heatwaves and flash floods, critical data is trapped in separate silos—weather forecasts, municipal water reserves, shelter occupancies, and road closures.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Legacy / Fragmented */}
          <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
            <div className="text-red-400 font-bold text-sm mb-3 uppercase tracking-wider font-mono">
              Legacy Siloed Operations
            </div>
            <ul className="space-y-3 text-xs text-slate-300">
              <li className="flex items-start gap-2.5">
                <span className="text-red-400 font-bold">✕</span>
                <span>Weather data is not linked to building block thermal retention (BBC) or canopy cover.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-red-400 font-bold">✕</span>
                <span>Shelter capacity bottlenecks are only discovered when evacuees are turned away at the door.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-red-400 font-bold">✕</span>
                <span>Emergency water tankers are dispatched reactively after water line pressure collapse.</span>
              </li>
            </ul>
          </div>

          {/* LIFE-LINE AI Solution */}
          <div className="p-6 bg-cyan-950/20 border border-cyan-500/30 rounded-2xl">
            <div className="text-cyan-400 font-bold text-sm mb-3 uppercase tracking-wider font-mono">
              LIFE-LINE Unified Intelligence
            </div>
            <ul className="space-y-3 text-xs text-slate-200">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>Synchronizes Landsat-9 LST with real-time Open-Meteo forecasts to pinpoint micro-urban heat pockets.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>Simplex resource allocation optimizer pre-positions water tankers and mobile generators 3 hours before peak.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>Live route accessibility engine dynamically reroutes fleet around submerged bridges and blocked roads.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 6. FEATURE SHOWCASE (6 Cards) */}
      <section id="features" className="px-6 py-16 bg-[#090D16] border-y border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-semibold">
              Platform Modules
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              End-to-End Emergency Intelligence Architecture
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Engineered for municipal command centers, emergency medical coordinators, and public safety dispatchers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featureCards.map((feat, idx) => (
              <div
                key={idx}
                className="p-5 bg-slate-900/70 border border-slate-800 rounded-xl hover:border-slate-700 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center mb-3">
                    {feat.icon}
                  </div>
                  <h3 className="font-bold text-white text-sm group-hover:text-cyan-300 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>

                <button
                  onClick={() => handleLaunch(feat.tab)}
                  className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  <span>{feat.actionLabel}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. HOW IT WORKS: 4-STAGE PIPELINE */}
      <section id="how-it-works" className="px-6 py-16 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-semibold">
            Execution Flow
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            From Raw Sensor Telemetry to Preventive Action
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl relative">
            <div className="font-mono text-xs font-bold text-cyan-400 mb-1">01. DATA INGESTION</div>
            <h4 className="font-bold text-white text-sm mb-1">Sensor Ingestion</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Pulls live Open-Meteo weather, Landsat-9 thermal data, Bow River gauge levels, and CAD dispatches.
            </p>
          </div>

          <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl relative">
            <div className="font-mono text-xs font-bold text-red-400 mb-1">02. RISK MODELING</div>
            <h4 className="font-bold text-white text-sm mb-1">Vulnerability Matrix</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Calculates sector heat island retention (LST/NDBI), flood risk, and vulnerable resident concentrations.
            </p>
          </div>

          <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl relative">
            <div className="font-mono text-xs font-bold text-amber-400 mb-1">03. OPTIMIZATION</div>
            <h4 className="font-bold text-white text-sm mb-1">Resource Pre-Positioning</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Algorithmic solver calculates optimal water tanker and generator allocations minimizing travel ETA.
            </p>
          </div>

          <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl relative">
            <div className="font-mono text-xs font-bold text-emerald-400 mb-1">04. PREVENTIVE ACTION</div>
            <h4 className="font-bold text-white text-sm mb-1">Auditable CAD Dispatch</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Incident commanders review recommendations, dispatch units, and broadcast TTS alerts.
            </p>
          </div>
        </div>
      </section>

      {/* 8. FINAL CTA & FOOTER */}
      <section className="px-6 py-16 bg-gradient-to-b from-[#090D16] to-[#080C14] border-t border-slate-800 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            {t.prepareBefore}
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto mb-8">
            Deploy proactive emergency operations intelligence to anticipate climate risks before they become mass casualties.
          </p>
          <button
            onClick={() => handleLaunch('overview')}
            className="px-8 py-3.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-sm rounded-xl shadow-2xl shadow-cyan-500/30 transition-all hover:scale-105"
          >
            {t.enterApp}
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 border-t border-slate-800/80 bg-[#080C14] text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-slate-400" />
            <span className="font-semibold text-slate-400">LIFE-LINE AI Emergency Intelligence Platform</span>
            <span>·</span>
            <span>© 2026</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono text-slate-500">
            <span>Data Sources: Open-Meteo · USGS · OpenStreetMap · Calgary CAD</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
