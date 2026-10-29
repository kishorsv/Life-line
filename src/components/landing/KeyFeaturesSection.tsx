import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Radio,
  Brain,
  Package,
  LayoutDashboard,
  Bell,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const KeyFeaturesSection: React.FC = () => {
  const { setActiveTab, setPage } = useApp();

  const handleLaunch = (tab: any) => {
    setActiveTab(tab);
    setPage('dashboard');
  };

  const features = [
    {
      title: 'Real-Time Monitoring',
      desc: 'Track risks, alerts and resource availability in real time.',
      icon: <Radio className="w-4 h-4 text-cyan-400" />,
      tab: 'live-map',
      badge: 'Live GIS Feed',
      // High-tech visual thumbnail
      visual: (
        <div className="relative w-full h-36 bg-[#040914] overflow-hidden rounded-t-xl flex items-center justify-center">
          <div className="absolute inset-0 bg-grid-tactical-dense opacity-70" />
          <svg className="w-full h-full text-cyan-500/30" viewBox="0 0 200 120">
            <circle cx="100" cy="60" r="45" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" />
            <circle cx="100" cy="60" r="25" fill="none" stroke="currentColor" strokeWidth="0.8" />
            <line x1="20" y1="60" x2="180" y2="60" stroke="currentColor" strokeWidth="0.6" />
            <line x1="100" y1="10" x2="100" y2="110" stroke="currentColor" strokeWidth="0.6" />
            <polygon points="70,40 130,35 150,80 85,90" fill="#00d2ff" fillOpacity="0.12" stroke="#00d2ff" strokeWidth="1.2" />
            <circle cx="120" cy="55" r="4" fill="#ff2a5f" className="animate-ping-subtle" />
            <circle cx="120" cy="55" r="2.5" fill="#ff2a5f" />
          </svg>
          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-[#070E22]/90 border border-cyan-500/30 text-[9px] font-mono text-cyan-300">
            RADAR 120km · 4 SEC
          </div>
        </div>
      ),
    },
    {
      title: 'AI Risk Prediction',
      desc: 'Forecast potential risks using advanced machine learning models.',
      icon: <Brain className="w-4 h-4 text-purple-400" />,
      tab: 'vulnerability',
      badge: 'Neural Engine',
      visual: (
        <div className="relative w-full h-36 bg-[#090616] overflow-hidden rounded-t-xl flex items-center justify-center">
          <div className="absolute w-24 h-24 rounded-full bg-purple-600/20 blur-xl" />
          <div className="relative flex flex-col items-center">
            <div className="w-14 h-14 rounded-2xl bg-purple-950/80 border border-purple-500/50 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.4)]">
              <span className="font-extrabold text-base text-purple-300 font-mono tracking-wider">AI</span>
            </div>
            <div className="flex gap-2 mt-2">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse delay-100" />
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse delay-200" />
            </div>
          </div>
          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-[#130D2B]/90 border border-purple-500/30 text-[9px] font-mono text-purple-300">
            LANDSAT-9 + GEMINI
          </div>
        </div>
      ),
    },
    {
      title: 'Resource Management',
      desc: 'Connect with medical aid, relief supplies and response teams instantly.',
      icon: <Package className="w-4 h-4 text-emerald-400" />,
      tab: 'resources',
      badge: 'Dynamic Dispatch',
      visual: (
        <div className="relative w-full h-36 bg-[#041210] overflow-hidden rounded-t-xl p-3 flex flex-col justify-center">
          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-[10px] text-slate-300 font-mono mb-1">
                <span>Water Reserves</span>
                <span className="text-emerald-400 font-bold">140,000 L</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full w-[78%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[10px] text-slate-300 font-mono mb-1">
                <span>Shelter Beds</span>
                <span className="text-cyan-400 font-bold">73% Full</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-500 rounded-full w-[73%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[10px] text-slate-300 font-mono mb-1">
                <span>Backup Generators</span>
                <span className="text-amber-400 font-bold">12 / 12 Operational</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full w-[100%]" />
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Community Dashboard',
      desc: 'Get complete insights for better decision making.',
      icon: <LayoutDashboard className="w-4 h-4 text-blue-400" />,
      tab: 'overview',
      badge: 'Unified CAD',
      visual: (
        <div className="relative w-full h-36 bg-[#070D1F] overflow-hidden rounded-t-xl p-3 flex items-center justify-center">
          <div className="w-full grid grid-cols-2 gap-2">
            <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800 text-left">
              <div className="text-[9px] text-slate-400 font-mono">SECTORS</div>
              <div className="text-xs font-bold text-white mt-0.5">5 Monitored</div>
              <div className="text-[9px] text-emerald-400 mt-1">● 98.4% Normal</div>
            </div>
            <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800 text-left">
              <div className="text-[9px] text-slate-400 font-mono">DISPATCH</div>
              <div className="text-xs font-bold text-cyan-400 mt-0.5">8.4m Avg ETA</div>
              <div className="text-[9px] text-slate-400 mt-1">Simplex Auto</div>
            </div>
          </div>
          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-blue-950/80 border border-blue-500/30 text-[9px] font-mono text-blue-300">
            EOC-MULTI-VIEW
          </div>
        </div>
      ),
    },
    {
      title: 'Emergency Alerts',
      desc: 'Instant notifications for critical situations and updates.',
      icon: <Bell className="w-4 h-4 text-[#ff2a5f]" />,
      tab: 'incidents',
      badge: 'Priority Broadcast',
      visual: (
        <div className="relative w-full h-36 bg-[#16050C] overflow-hidden rounded-t-xl p-3 flex items-center justify-center">
          <div className="w-full max-w-[190px] p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/60 shadow-[0_0_15px_rgba(255,42,95,0.3)]">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-2 h-2 rounded-full bg-[#ff2a5f] animate-ping" />
              <span className="text-[10px] font-black text-white font-mono">CRITICAL WARNING</span>
            </div>
            <div className="text-[9px] text-rose-200 line-clamp-2">
              Flash flood surge cresting Bow River Basin sector.
            </div>
            <div className="mt-1 text-[8px] font-mono text-rose-400 flex justify-between">
              <span>CAD #INC-1092</span>
              <span>NOW</span>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <section id="features" className="relative px-4 sm:px-8 py-20 bg-[#070B14]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="mb-14">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#ff2a5f]">
              KEY FEATURES
            </span>
            <div className="w-8 h-0.5 bg-[#ff2a5f]" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
            Powerful Features for Safer Communities
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Everything you need to predict risks, allocate resources and create a safer, stronger future.
          </p>
        </div>

        {/* 5 Rich Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {features.map((feat) => (
            <div
              key={feat.title}
              onClick={() => handleLaunch(feat.tab)}
              className="rounded-2xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-400/60 shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between overflow-hidden cursor-pointer group"
            >
              {/* Graphic Visual Header */}
              {feat.visual}

              {/* Body */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between bg-[#0B132A]">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                      {feat.icon}
                    </div>
                    <span className="text-[10px] font-mono font-semibold text-cyan-300">
                      {feat.badge}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors leading-tight mb-2">
                    {feat.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    {feat.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-cyan-400 group-hover:text-cyan-300">
                  <span>Explore Module</span>
                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
