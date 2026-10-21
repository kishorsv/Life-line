import React from 'react';
import { useApp } from '../../context/AppContext';
import { GISMap } from '../gis/GISMap';
import { DigitalTwin3D } from '../gis/DigitalTwin3D';
import { Layers, MapPin, Box, Shield, Eye } from 'lucide-react';

export const LiveRiskMapView: React.FC = () => {
  const { is3DMode, setIs3DMode, sectors, selectedSector, setSelectedSector } = useApp();

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-3 bg-[#080C14]">
      {/* Top Banner Toolbar */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span className="font-bold text-white">Full-Scale Geospatial Command Map</span>
          </div>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400 font-mono text-[11px]">Calgary Met Area EPSG:4326</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIs3DMode(!is3DMode)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
              is3DMode
                ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>{is3DMode ? 'Switch to 2D Vector Map' : 'Switch to 3D Digital Twin'}</span>
          </button>
        </div>
      </div>

      {/* Map Rendering Viewport */}
      <div className="flex-1 min-h-[500px]">
        {is3DMode ? <DigitalTwin3D /> : <GISMap />}
      </div>
    </div>
  );
};
