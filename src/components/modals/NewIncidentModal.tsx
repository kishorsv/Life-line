import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Incident } from '../../types';
import { Plus, X, Radio, MapPin, Send } from 'lucide-react';

export const NewIncidentModal: React.FC = () => {
  const { isNewIncidentModalOpen, setIsNewIncidentModalOpen, addIncident, sectors } = useApp();

  const [category, setCategory] = useState<Incident['category']>('Heat Stroke / Medical');
  const [severity, setSeverity] = useState<Incident['severity']>('CRITICAL');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [sectorId, setSectorId] = useState(sectors[0]?.id || 'SEC-DOWNTOWN');
  const [callerName, setCallerName] = useState('911 CAD Relay');
  const [callerPhone, setCallerPhone] = useState('+1 (403) 555-0100');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isNewIncidentModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError('Please enter an incident summary description.');
      return;
    }
    if (!address.trim()) {
      setFormError('Please provide a specific street address or intersection.');
      return;
    }

    setSubmitting(true);
    try {
      await addIncident({
        category,
        severity,
        title: title.trim(),
        description: description.trim() || 'Reported through emergency dispatch console.',
        address: address.trim(),
        sectorId,
        callerName,
        callerPhone,
      });
      setIsNewIncidentModalOpen(false);
      setTitle('');
      setDescription('');
      setAddress('');
      setFormError(null);
    } catch (err: any) {
      setFormError(err?.message || 'Failed to submit incident. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 select-none">
      <div className="w-full max-w-lg bg-[#090D16] border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-red-500" />
            <h3 className="font-bold text-white text-sm">Log New CAD Emergency Incident</h3>
          </div>
          <button
            onClick={() => setIsNewIncidentModalOpen(false)}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs">
          {formError && (
            <div className="p-2.5 bg-red-950/50 border border-red-500/40 rounded-lg text-red-300 text-xs font-mono">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 font-semibold mb-1 block">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Incident['category'])}
                className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
              >
                <option value="Heat Stroke / Medical">Heat Stroke / Medical</option>
                <option value="Urban Flash Flood">Urban Flash Flood</option>
                <option value="Power Grid Failure">Power Grid Failure</option>
                <option value="Water Main Rupture">Water Main Rupture</option>
                <option value="Road Submersion">Road Submersion</option>
                <option value="Elderly Distress">Elderly Distress</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400 font-semibold mb-1 block">CAD Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Incident['severity'])}
                className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono font-bold"
              >
                <option value="CRITICAL">CRITICAL</option>
                <option value="ELEVATED">ELEVATED</option>
                <option value="MODERATE">MODERATE</option>
                <option value="LOW">LOW</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-slate-400 font-semibold mb-1 block">Incident Summary</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Substation transformer explosion, multiple residential buildings without power"
              className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 font-semibold mb-1 block">Street Address</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 7th Ave SW & 4th St"
                className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="text-slate-400 font-semibold mb-1 block">Target Sector</label>
              <select
                value={sectorId}
                onChange={(e) => setSectorId(e.target.value)}
                className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
              >
                {sectors.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-slate-400 font-semibold mb-1 block">Detailed Observation Notes</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Dispatched units, hazards on scene, casualties..."
              className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsNewIncidentModalOpen(false)}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-lg text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-xs shadow-lg transition-all"
            >
              {submitting ? 'Registering...' : 'Transmit Incident into Queue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
