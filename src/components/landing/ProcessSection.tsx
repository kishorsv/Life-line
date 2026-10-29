import React from 'react';
import { Database, Brain, Share2, Heart, ArrowRight } from 'lucide-react';

export const ProcessSection: React.FC = () => {
  const steps = [
    {
      number: '1',
      title: 'Collect & Analyze',
      desc: 'Gather real-time data from multiple sources and analyze community vulnerabilities using AI.',
      icon: <Database className="w-6 h-6 text-cyan-400" />,
      circleColor: 'bg-cyan-950/60 border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(0,210,255,0.25)]',
    },
    {
      number: '2',
      title: 'Predict Risks',
      desc: 'Identify potential risks and vulnerable areas before crises happen.',
      icon: <Brain className="w-6 h-6 text-purple-400" />,
      circleColor: 'bg-purple-950/60 border-purple-500/40 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.25)]',
    },
    {
      number: '3',
      title: 'Connect Resources',
      desc: 'Match communities with available resources, medical support and response teams.',
      icon: <Share2 className="w-6 h-6 text-emerald-400" />,
      circleColor: 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.25)]',
    },
    {
      number: '4',
      title: 'Save Lives',
      desc: 'Enable faster response, better preparedness and stronger, safer communities.',
      icon: <Heart className="w-6 h-6 text-[#ff2a5f]" />,
      circleColor: 'bg-rose-950/60 border-rose-500/40 text-[#ff2a5f] shadow-[0_0_15px_rgba(255,42,95,0.3)]',
    },
  ];

  return (
    <section id="how-it-works" className="relative px-4 sm:px-8 py-20 bg-[#050A17] border-t border-cyan-500/15">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="mb-14">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#ff2a5f]">
              OUR PROCESS
            </span>
            <div className="w-8 h-0.5 bg-[#ff2a5f]" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
            How LIFE-LINE AI Makes a Difference
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            From data to action — our AI platform analyzes, predicts and connects communities with the resources they need, when they need them most.
          </p>
        </div>

        {/* 4 Connected Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((step, idx) => (
            <div key={step.number} className="relative flex flex-col">
              {/* Card Container */}
              <div className="h-full p-6 sm:p-7 rounded-2xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-400/50 shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between">
                <div>
                  {/* Icon Circle */}
                  <div
                    className={`w-14 h-14 rounded-2xl border flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${step.circleColor}`}
                  >
                    {step.icon}
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-white mb-2.5 group-hover:text-cyan-300 transition-colors">
                    {step.number}. {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>

              {/* Connecting arrow for desktop (not on last card) */}
              {idx < steps.length - 1 && (
                <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-6 h-6 rounded-full bg-[#070B14] border border-cyan-500/30 items-center justify-center text-cyan-400">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
