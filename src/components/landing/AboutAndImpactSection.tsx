import React from 'react';
import { ShieldCheck, Sparkles, TrendingUp, Users, HeartHandshake, CheckCircle } from 'lucide-react';

export const AboutAndImpactSection: React.FC = () => {
  const stats = [
    { value: '248', label: 'Communities Monitored', sub: 'Continuously active sectors' },
    { value: '94.8%', label: 'AI Prediction Accuracy', sub: 'Calibrated with Landsat-9' },
    { value: '18.4 min', label: 'Early Warning Lead Time', sub: 'Faster than reactive 911' },
    { value: '100%', label: 'Auditable Logic', sub: 'Zero black-box decisions' },
  ];

  return (
    <section id="about" className="relative px-4 sm:px-8 py-20 bg-[#070B14] border-t border-cyan-500/15">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#ff2a5f]">
              ABOUT LIFE-LINE AI
            </span>
            <div className="w-8 h-0.5 bg-[#ff2a5f]" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Protecting Communities Through Predictive Intelligence
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Founded to solve the compound emergency crisis gap: when extreme weather, power grid failures, and medical surges hit at once, traditional siloed operations fall behind. LIFE-LINE AI bridges the gap with explainable predictive modeling.
          </p>
        </div>

        {/* 4 Impact Statistics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="p-6 rounded-2xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 text-center shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
            >
              <div className="text-3xl sm:text-4xl lg:text-5xl font-black font-mono text-white mb-1.5 drop-shadow-[0_0_15px_rgba(0,210,255,0.3)]">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm font-bold text-cyan-300">{stat.label}</div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono">{stat.sub}</div>
            </div>
          ))}
        </div>

        {/* Operational Verification Card & Quote */}
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-[#0B1530] via-[#091226] to-[#060D1E] border border-cyan-500/30 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#ff2a5f]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-400 mb-3">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>OPERATIONAL FIELD REPORT</span>
              </div>
              <blockquote className="text-lg sm:text-xl text-slate-100 font-medium leading-relaxed italic mb-6">
                “During the peak heatwave alert, LIFE-LINE AI pre-positioned 4 water tankers and 2 mobile generators to the Downtown core 3 hours before transformer temperatures breached critical thresholds. That early dispatch prevented a localized hospital power collapse.”
              </blockquote>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-cyan-900/60 border border-cyan-400/50 flex items-center justify-center font-bold text-cyan-300 text-sm">
                  SJ
                </div>
                <div>
                  <div className="font-bold text-white text-sm">Cmdr. Sarah Jenkins</div>
                  <div className="text-xs text-slate-400">Incident Commander, Calgary Metro EOC</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-2">
                Operational Commitments
              </div>
              <div className="flex items-start gap-2.5 text-xs text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Zero Private Health Information stored on public networks</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Ground truth physical telemetry validation on all forecasts</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Full offline resilience for local field dispatchers</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
