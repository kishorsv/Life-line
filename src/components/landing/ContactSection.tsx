import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Phone,
  Mail,
  MapPin,
  AlertTriangle,
  Send,
  CheckCircle2,
  ShieldAlert,
  Radio,
} from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { submitCitizenReport, setActiveTab, setPage } = useApp();

  const [hazardCategory, setHazardCategory] = useState<
    'Flooding' | 'Heat Emergency' | 'Blocked Route' | 'Water Shortage' | 'Cooling Facility Issue' | 'Other'
  >('Flooding');
  const [title, setTitle] = useState('');
  const [locationName, setLocationName] = useState('');
  const [description, setDescription] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const handleSubmitHazard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !locationName.trim() || !description.trim()) return;

    try {
      setIsSubmitting(true);
      await submitCitizenReport({
        title,
        locationName,
        category: hazardCategory,
        description: `${description} [Contact: ${contactInfo || 'Anonymous'}]`,
        urgency: hazardCategory === 'Flooding' || hazardCategory === 'Heat Emergency' ? 'HIGH' : 'MEDIUM',
        lat: 51.0486 + (Math.random() - 0.5) * 0.05,
        lng: -114.0708 + (Math.random() - 0.5) * 0.05,
      });

      setSubmitSuccess('Hazard report dispatched to Cloud Firestore and queued for CAD operator triage.');
      setTitle('');
      setLocationName('');
      setDescription('');
      setContactInfo('');
      setTimeout(() => setSubmitSuccess(null), 6000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative px-4 sm:px-8 py-20 bg-[#070B14] border-t border-cyan-500/15">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Direct Operations Center Contacts */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-[#ff2a5f]">
                  COMMUNICATIONS & DISPATCH
                </span>
                <div className="w-8 h-0.5 bg-[#ff2a5f]" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">
                Connect with Emergency Coordination
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed mb-8">
                Operating 24/7/365 to link regional first responders, hospital logistics directors, and community leaders.
              </p>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Emergency Operations Hotline</div>
                    <div className="font-mono font-bold text-white text-sm">+1 (403) 555-EOC-1 (Toll-Free)</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-950/80 border border-blue-500/40 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">CAD Integration & Agency Partnerships</div>
                    <div className="font-mono font-bold text-white text-sm">dispatch@life-line-ai.internal</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Regional Command Headquarters</div>
                    <div className="font-mono font-bold text-white text-sm">Calgary Emergency Operations Center</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-slate-800/80 mt-8 text-xs text-slate-500">
              <span className="font-semibold text-slate-400">Life-Threatening Emergencies:</span> If you are in immediate danger, dial 911 immediately.
            </div>
          </div>

          {/* Right Column: Citizen Community Hazard Report Form (Saves to Firestore!) */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#091226]/85 backdrop-blur-xl border border-cyan-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                <h3 className="font-bold text-lg text-white">Report Local Hazard / Citizen Triage</h3>
              </div>
              <p className="text-xs text-slate-400 mb-6">
                Directly report flooded roads, heat distress hotspots, or downed powerlines into the operational CAD system.
              </p>

              {submitSuccess && (
                <div className="mb-6 p-4 rounded-xl bg-emerald-950/80 border border-emerald-400/80 text-xs text-emerald-200 flex items-center gap-2.5 animate-fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSubmitHazard} className="space-y-4">
                {/* Category Pills */}
                <div>
                  <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-2">
                    Hazard Classification
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'Flooding', label: 'Flooded Road' },
                      { id: 'Heat Emergency', label: 'Heat Distress' },
                      { id: 'Blocked Route', label: 'Blocked Route' },
                      { id: 'Water Shortage', label: 'Water Gap' },
                    ].map((cat) => (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => setHazardCategory(cat.id as any)}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                          hazardCategory === cat.id
                            ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-400 shadow-[0_0_12px_rgba(0,210,255,0.4)]'
                            : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Incident Title */}
                <div>
                  <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                    Hazard Summary Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Submerged culvert under 4th Street Underpass"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-cyan-400 text-sm text-white placeholder-slate-600 outline-none transition-colors"
                  />
                </div>

                {/* Location */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                      Specific Location / Intersection
                    </label>
                    <input
                      type="text"
                      required
                      value={locationName}
                      onChange={(e) => setLocationName(e.target.value)}
                      placeholder="e.g. 4th Ave & 8th St SW"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-cyan-400 text-sm text-white placeholder-slate-600 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                      Your Phone / Email (Optional)
                    </label>
                    <input
                      type="text"
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="For dispatcher verification"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-cyan-400 text-sm text-white placeholder-slate-600 outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                    Field Observations & Details
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe water depth, vulnerable individuals nearby, or vehicle obstruction..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-cyan-400 text-sm text-white placeholder-slate-600 outline-none transition-colors resize-none"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#ff2a5f] to-rose-600 hover:from-[#ff3d70] hover:to-rose-500 text-white font-bold text-sm shadow-[0_0_20px_rgba(255,42,95,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Transmitting to Cloud Firestore...' : 'Submit Real-Time Hazard Report'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
