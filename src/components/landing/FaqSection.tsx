import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How does LIFE-LINE AI integrate with existing 911 / CAD dispatch networks?',
      a: 'LIFE-LINE AI ingests standard NENA / CAP (Common Alerting Protocol) JSON/XML streams and provides bi-directional API webhooks. Dispatches, unit assignments, and situational status automatically sync with your municipal CAD database.',
    },
    {
      q: 'How does the predictive engine forecast risks without hallucinating?',
      a: 'Our models are strictly physics-grounded. Vulnerability calculations use USGS hydrological discharge rates, Open-Meteo calibrated heat index models, Landsat-9 thermal infrared observations, and municipal infrastructure telemetry. Every AI recommendation includes an auditable mathematical explanation.',
    },
    {
      q: 'Can human incident commanders override automated resource dispatch suggestions?',
      a: 'Yes, 100%. The system operates under human-in-the-loop oversight. Dispatchers can approve, reject, modify, or simulate alternative asset rebalance plans before any physical vehicles move.',
    },
    {
      q: 'How is citizen-submitted hazard data verified before dispatching units?',
      a: 'Citizen submissions through the Community Portal undergo automated geometric clustering (cross-referencing with sensor alarms and adjacent citizen reports), image triage, and human operator review before triggering priority dispatch.',
    },
    {
      q: 'Does LIFE-LINE AI maintain operational state during grid blackouts or severed connectivity?',
      a: 'Yes. The system utilizes local browser cache, service workers, and local SQLite/IndexedDB replicas. When field networks go down, CAD operators continue logging units, which automatically reconcile to Cloud Firestore upon connection restoration.',
    },
  ];

  return (
    <section id="faq" className="relative px-4 sm:px-8 py-20 bg-[#050915] border-t border-cyan-500/15">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#ff2a5f]">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <div className="w-8 h-0.5 bg-[#ff2a5f]" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
            Operational & Architectural FAQs
          </h2>
          <p className="text-sm text-slate-400">
            Answers for municipal emergency coordinators, city planners, and public safety personnel.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-[#091226]/80 backdrop-blur-xl border border-cyan-500/20 overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-slate-900/40 transition-colors"
                >
                  <span className="font-bold text-sm sm:text-base text-white flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{faq.q}</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-cyan-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/60 bg-[#070D1C]/60">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
