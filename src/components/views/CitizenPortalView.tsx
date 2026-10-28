import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CitizenReport } from '../../types';
import {
  Users,
  Send,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Image,
  Clock,
  MapPin,
  Sparkles,
  X,
  FileQuestion,
} from 'lucide-react';

export const CitizenPortalView: React.FC = () => {
  const { citizenReports, submitCitizenReport, t } = useApp();

  const [category, setCategory] = useState<CitizenReport['category']>('Water Shortage');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [triageFilter, setTriageFilter] = useState<'ALL' | 'PENDING_TRIAGE' | 'CORROBORATED' | 'VERIFIED'>('ALL');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setErrorMessage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage('Please provide a brief title describing the situation.');
      return;
    }
    if (!description.trim()) {
      setErrorMessage('Please enter observable conditions in the description.');
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);
    try {
      await submitCitizenReport({
        category,
        title: title.trim(),
        description: description.trim(),
        locationName: locationName.trim() || 'Citizen GPS Pin, Calgary',
        imageBase64: imagePreview || undefined,
      });
      setSubmitSuccess(true);
      setTitle('');
      setDescription('');
      setLocationName('');
      setImagePreview(null);
      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (err) {
      console.error('Failed to submit report:', err);
      setErrorMessage('Network error: Unable to transmit report. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col xl:flex-row h-full overflow-y-auto p-4 gap-4 bg-[#080C14] text-slate-100 select-none">
      {/* Left: Report Submission Form */}
      <div className="w-full xl:w-[480px] bg-[#090D16] border border-slate-800 rounded-xl p-4 flex flex-col shrink-0">
        <div className="pb-3 border-b border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-white text-sm">{t.submitEmergencyReport}</h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Submit on-the-ground hazard reports. AI vision will cross-examine observations with CAD spatial models.
          </p>
        </div>

        {submitSuccess && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-300 text-xs mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t.reportSubmittedMsg}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 text-xs mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="p-1 hover:bg-rose-500/20 text-rose-400 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="text-slate-400 font-semibold mb-1 block">{t.reportCategory}</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CitizenReport['category'])}
              className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="Water Shortage">Water Shortage / Dry Fountains</option>
              <option value="Flooding">Flooding / Road Underpass Waterlogging</option>
              <option value="Cooling Facility Issue">Cooling Facility Offline / AC Failure</option>
              <option value="Blocked Route">Blocked Access Route / Fallen Debris</option>
              <option value="Heat Emergency">Heat Emergency / Vulnerable Distress</option>
              <option value="Other">Other Environmental Incident</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 font-semibold mb-1 block">{t.reportTitle} *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="e.g. Substation AC failed, seniors in 3rd floor distress"
              className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-slate-400 font-semibold mb-1 block">{t.reportLocation}</label>
            <input
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="e.g. 5th Ave SW & 8th St, Downtown"
              className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-slate-400 font-semibold mb-1 block">{t.reportDesc} *</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Describe observable conditions, number of people affected, and urgent needs..."
              className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-none"
            />
          </div>

          {/* Photo Upload with AI Vision analysis preview */}
          <div>
            <label className="text-slate-400 font-semibold mb-1 block">{t.uploadPhoto}</label>
            <div className="border border-dashed border-slate-700 rounded-lg p-3 text-center bg-slate-900/50 hover:bg-slate-900 transition-colors cursor-pointer relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
              <div className="text-[11px] text-slate-300">
                {imagePreview ? 'Photo attached! Click to replace' : 'Attach photo for Gemini AI damage inspection'}
              </div>
            </div>

            {imagePreview && (
              <div className="mt-2 relative rounded-lg overflow-hidden border border-slate-700 max-h-36 group">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <span className="absolute bottom-1 right-2 px-1.5 py-0.5 bg-slate-950/80 text-cyan-300 font-mono text-[9px] rounded">
                  Gemini Vision Ready
                </span>
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="absolute top-1.5 right-1.5 p-1 bg-slate-900/90 text-rose-400 hover:text-white hover:bg-rose-600 rounded-md transition-colors shadow-lg"
                  title="Remove uploaded image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Transmitting & Validating...' : t.submitReportBtn}</span>
          </button>
        </form>
      </div>

      {/* Right: Citizen Submissions Triage Stream */}
      <div className="flex-1 bg-[#090D16] border border-slate-800 rounded-xl p-4 flex flex-col overflow-hidden">
        <div className="pb-3 border-b border-slate-800 mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-white text-sm">Citizen Reports Triage Queue</h3>
            <p className="text-[11px] text-slate-400">
              Community submissions awaiting CAD review, corroboration, and automated AI image inspection.
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['ALL', 'PENDING_TRIAGE', 'CORROBORATED', 'VERIFIED'] as const).map((filter) => {
              const count = filter === 'ALL'
                ? citizenReports.length
                : citizenReports.filter(r => r.status === filter).length;
              const isActive = triageFilter === filter;
              return (
                <button
                  key={filter}
                  onClick={() => setTriageFilter(filter)}
                  className={`px-2 py-1 rounded text-[10px] font-mono transition-colors ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {filter === 'ALL' ? 'ALL' : filter.replace('_', ' ')} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          {citizenReports
            .filter(r => triageFilter === 'ALL' || r.status === triageFilter)
            .map((report) => (
              <div
                key={report.id}
                className="p-3.5 bg-slate-900/70 border border-slate-800 rounded-xl space-y-2 text-xs hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-400">{report.id}</span>
                    <span className="font-bold text-white text-xs">{report.title}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      report.status === 'VERIFIED'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : report.status === 'CORROBORATED'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {report.status}
                  </span>
                </div>

                <p className="text-slate-300 text-xs leading-relaxed">{report.description}</p>

                <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    <span>{report.locationName}</span>
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>{report.submittedAt}</span>
                  </span>
                </div>

                {/* AI Verification Note */}
                {report.aiVerificationSummary && (
                  <div className="p-2 bg-slate-950/80 border border-cyan-500/20 rounded-lg text-[11px] text-cyan-300 flex items-start gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{report.aiVerificationSummary}</span>
                  </div>
                )}
              </div>
            ))}

          {citizenReports.filter(r => triageFilter === 'ALL' || r.status === triageFilter).length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center border border-dashed border-slate-800 rounded-xl bg-slate-900/30">
              <FileQuestion className="w-8 h-8 text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-300">No Reports Match Filter</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                {triageFilter === 'ALL'
                  ? 'No citizen hazard reports have been submitted yet.'
                  : `No citizen reports currently in "${triageFilter.replace('_', ' ')}" status.`}
              </p>
              {triageFilter !== 'ALL' && (
                <button
                  onClick={() => setTriageFilter('ALL')}
                  className="mt-3 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs text-cyan-400 rounded-lg transition-colors font-mono"
                >
                  Show All Reports
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
