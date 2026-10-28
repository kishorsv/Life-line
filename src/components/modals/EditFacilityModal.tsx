import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Facility } from '../../types';
import { Warehouse, X, Save, Droplets, Users, Zap } from 'lucide-react';

export const EditFacilityModal: React.FC = () => {
  const {
    isEditFacilityModalOpen,
    setIsEditFacilityModalOpen,
    selectedFacility,
    updateFacilityCapacity,
  } = useApp();

  const [occupancy, setOccupancy] = useState<number>(0);
  const [water, setWater] = useState<number>(0);
  const [status, setStatus] = useState<Facility['status']>('Operational');
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedFacility) {
      setOccupancy(selectedFacility.currentOccupancy);
      setWater(selectedFacility.waterSupplyLiters);
      setStatus(selectedFacility.status);
      setValidationError(null);
    }
  }, [selectedFacility]);

  if (!isEditFacilityModalOpen || !selectedFacility) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (occupancy < 0) {
      setValidationError('Occupancy cannot be a negative value.');
      return;
    }
    if (occupancy > selectedFacility.totalCapacity) {
      setValidationError(
        `Occupancy (${occupancy}) exceeds the licensed facility capacity of ${selectedFacility.totalCapacity} beds.`
      );
      return;
    }
    if (water < 0) {
      setValidationError('Potable water reserve volume cannot be negative.');
      return;
    }

    // Auto-escalate status if at capacity
    let effectiveStatus = status;
    if (occupancy >= selectedFacility.totalCapacity && status === 'Operational') {
      effectiveStatus = 'At Capacity';
    }

    setSaving(true);
    try {
      await updateFacilityCapacity(selectedFacility.id, occupancy, water, effectiveStatus);
      setIsEditFacilityModalOpen(false);
    } catch (err: any) {
      setValidationError(err?.message || 'Failed to update facility reserves.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 select-none">
      <div className="w-full max-w-md bg-[#090D16] border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Warehouse className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-white text-sm">Update Facility Reserves</h3>
          </div>
          <button
            onClick={() => setIsEditFacilityModalOpen(false)}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs">
          {validationError && (
            <div className="p-2.5 bg-red-950/50 border border-red-500/40 rounded-lg text-red-300 text-xs font-mono">
              {validationError}
            </div>
          )}
          <div>
            <span className="font-bold text-white block text-sm">{selectedFacility.name}</span>
            <span className="text-[11px] text-slate-400 font-mono">{selectedFacility.type} · Max {selectedFacility.totalCapacity} beds</span>
          </div>

          <div>
            <label className="text-slate-400 font-semibold mb-1 block">
              Current Occupancy ({occupancy} / {selectedFacility.totalCapacity})
            </label>
            <input
              type="number"
              min="0"
              max={selectedFacility.totalCapacity}
              value={occupancy}
              onChange={(e) => setOccupancy(Number(e.target.value))}
              className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono font-bold"
            />
          </div>

          <div>
            <label className="text-slate-400 font-semibold mb-1 block">Potable Water Reserves (Liters)</label>
            <input
              type="number"
              min="0"
              step="500"
              value={water}
              onChange={(e) => setWater(Number(e.target.value))}
              className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono font-bold"
            />
          </div>

          <div>
            <label className="text-slate-400 font-semibold mb-1 block">Operating Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Facility['status'])}
              className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono font-bold"
            >
              <option value="Operational">Operational</option>
              <option value="Near Capacity">Near Capacity</option>
              <option value="At Capacity">At Capacity</option>
              <option value="Temporarily Closed">Temporarily Closed</option>
            </select>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditFacilityModalOpen(false)}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-lg text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs shadow-lg transition-all flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save & Publish Telemetry'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
