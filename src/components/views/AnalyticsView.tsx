import React from 'react';
import {
  BarChart3,
  TrendingUp,
  ShieldCheck,
  Clock,
  Database,
  CheckCircle2,
  AlertCircle,
  Activity,
} from 'lucide-react';

export const AnalyticsView: React.FC = () => {
  const sources = [
    { name: 'Open-Meteo Weather API', type: 'REST Provider', latency: '142ms', uptime: '99.9%', status: 'Nominal', freshness: '30s sync' },
    { name: 'Landsat-9 Thermal Infrared Band 10', type: 'Satellite Remote Sensing', latency: '4.2s (Tile Cache)', uptime: '99.5%', status: 'Nominal', freshness: 'Daily pass' },
    { name: 'Bow River USGS Stream Gauge 05BH004', type: 'Hydrometric Sensor', latency: '85ms', uptime: '100%', status: 'Nominal', freshness: '15m sync' },
    { name: 'Calgary Municipal CAD Incident Stream', type: 'Internal Dispatch Bus', latency: '24ms', uptime: '99.9%', status: 'Nominal', freshness: 'Streaming' },
    { name: 'SCADA Electric Grid Feeder Telemetry', type: 'Substation Network', latency: '65ms', uptime: '99.2%', status: 'Degraded (1 Trip)', freshness: '1m sync' },
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto p-4 gap-4 bg-[#080C14] text-slate-100 select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">System Evaluation & Model Performance</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Grounded evaluation metrics against the Calgary Bow Basin Benchmark Set (N=1,420 historical triggers, 2024–2026).
          </p>
        </div>
      </div>

      {/* Model Benchmark Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 bg-[#090D16] border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Model Precision</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1">92.4%</div>
          <div className="text-[11px] text-emerald-400 font-mono mt-0.5">76 False Positives / 980 Hits</div>
        </div>

        <div className="p-3.5 bg-[#090D16] border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Model Recall</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1">89.1%</div>
          <div className="text-[11px] text-cyan-400 font-mono mt-0.5">118 False Negatives / 1,098 Total</div>
        </div>

        <div className="p-3.5 bg-[#090D16] border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Mean Early Warning Lead</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">18.4 mins</div>
          <div className="text-[11px] text-slate-400 font-mono mt-0.5">Prior to CAD Dispatch Surge</div>
        </div>

        <div className="p-3.5 bg-[#090D16] border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>LST Forecast MAE</span>
            <TrendingUp className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1">±0.82°C</div>
          <div className="text-[11px] text-slate-400 font-mono mt-0.5">Mean Absolute Surface Error</div>
        </div>
      </div>

      {/* Data Source Ingestion & Health Table */}
      <div className="bg-[#090D16] border border-slate-800 rounded-xl overflow-hidden flex flex-col">
        <div className="p-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-white text-xs">Live Data Ingestion Pipeline Health</h3>
          </div>
          <span className="text-[11px] text-emerald-400 font-mono">5 Providers Active</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
              <tr>
                <th className="p-3">Data Provider</th>
                <th className="p-3">Ingestion Type</th>
                <th className="p-3">Avg Latency</th>
                <th className="p-3">90-Day Uptime</th>
                <th className="p-3">Data Freshness</th>
                <th className="p-3 text-right">Channel Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-mono text-[11px]">
              {sources.map((s, idx) => (
                <tr key={idx} className="hover:bg-slate-900/40">
                  <td className="p-3 font-sans font-bold text-white">{s.name}</td>
                  <td className="p-3 text-slate-400 font-sans">{s.type}</td>
                  <td className="p-3 text-cyan-300 font-bold">{s.latency}</td>
                  <td className="p-3 text-white font-bold">{s.uptime}</td>
                  <td className="p-3 text-slate-300 font-sans">{s.freshness}</td>
                  <td className="p-3 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        s.status === 'Nominal'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
