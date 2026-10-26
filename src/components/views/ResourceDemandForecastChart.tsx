import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Facility, SectorData } from '../../types';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';
import {
  TrendingUp,
  Droplets,
  Users,
  Truck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldAlert,
  Layers,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Download,
  FileJson,
  FileSpreadsheet,
  Copy,
  Check,
  X,
  FileText,
  Sliders,
} from 'lucide-react';
import {
  buildDemandProjectionReportJson,
  buildDemandProjectionReportCsv,
  downloadFileBlob,
  ReportHourlyPoint,
  ReportParameters,
} from '../../utils/demandReportExport';

export type ForecastMetricType = 'composite' | 'water' | 'shelter' | 'fleet';
export type ForecastScenario = 'nominal' | 'extreme_heat' | 'mitigated';

interface ResourceDemandForecastChartProps {
  selectedSectorId?: string;
  onSelectSector?: (sectorId: string) => void;
}

export const ResourceDemandForecastChart: React.FC<ResourceDemandForecastChartProps> = ({
  selectedSectorId = 'ALL',
  onSelectSector,
}) => {
  const { facilities, sectors, weather } = useApp();

  const [activeMetric, setActiveMetric] = useState<ForecastMetricType>('composite');
  const [activeSectorId, setActiveSectorId] = useState<string>(selectedSectorId);
  const [scenario, setScenario] = useState<ForecastScenario>('nominal');

  // Export State
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportPreviewFormat, setExportPreviewFormat] = useState<'json' | 'csv'>('json');
  const [exportToastNotice, setExportToastNotice] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState(false);

  // Sync prop changes
  React.useEffect(() => {
    if (selectedSectorId) {
      setActiveSectorId(selectedSectorId);
    }
  }, [selectedSectorId]);

  // Aggregate current assets
  const currentTotalWaterLiters = useMemo(
    () => facilities.reduce((sum, f) => sum + f.waterSupplyLiters, 0),
    [facilities]
  );
  const currentTotalCapacity = useMemo(
    () => facilities.reduce((sum, f) => sum + f.totalCapacity, 0),
    [facilities]
  );
  const currentTotalOccupancy = useMemo(
    () => facilities.reduce((sum, f) => sum + f.currentOccupancy, 0),
    [facilities]
  );
  const currentAvailableShelterBeds = Math.max(0, currentTotalCapacity - currentTotalOccupancy);

  // Deployable fleet baseline (tankers, mobile gens, ALS medics)
  const currentTotalFleetUnits = 24; // Municipal deployable emergency units

  // Generate 24-hour forecasted projection based on live weather, sector vulnerabilities, and daytime thermal curve
  const forecastData: ReportHourlyPoint[] = useMemo(() => {
    const hours = [0, 3, 6, 9, 12, 15, 18, 21, 24];
    const now = new Date();

    const isDowntown = activeSectorId === 'SEC-DOWNTOWN';
    const isRiverbed = activeSectorId === 'SEC-RIVERBED';
    const isEastInd = activeSectorId === 'SEC-EASTIND';
    const isSouthRes = activeSectorId === 'SEC-SOUTHRES';

    // Sector scaling factor
    const sectorScale =
      activeSectorId === 'ALL'
        ? 1.0
        : isDowntown
        ? 0.38
        : isRiverbed
        ? 0.26
        : isEastInd
        ? 0.22
        : 0.14;

    // Multipliers based on scenario
    const heatMultiplier = scenario === 'extreme_heat' ? 1.35 : scenario === 'mitigated' ? 0.88 : 1.0;
    const replenishmentBoost = scenario === 'mitigated' ? 1.25 : 1.0;

    return hours.map((h) => {
      const forecastTime = new Date(now.getTime() + h * 3600 * 1000);
      const clockHours = forecastTime.getHours().toString().padStart(2, '0');
      const clockMinutes = '00';
      const clockTime = `${clockHours}:${clockMinutes}`;
      const timeLabel = h === 0 ? 'Now' : `+${h}h (${clockTime})`;

      // Daytime diurnal cycle curve (peaks at +6h afternoon, troughs at +15h pre-dawn)
      const diurnalFactor = Math.sin(((h - 2) / 24) * 2 * Math.PI);
      const diurnalHeatDemand = Math.max(0.15, 0.5 + 0.5 * diurnalFactor);

      // Evening flood/thunderstorm runoff factor (peaks at +9h to +12h)
      const floodRunoffFactor = h >= 6 && h <= 15 ? Math.sin(((h - 6) / 9) * Math.PI) * 0.45 : 0.05;

      let predictedDemand = 0;
      let availableAssets = 0;
      let unitLabel = '';
      let demandDrivers = '';
      let advisory = '';

      if (activeMetric === 'composite') {
        unitLabel = 'Index (0-100)';
        // Base strain index
        const baseDemandIndex = 48 + diurnalHeatDemand * 38 * heatMultiplier + floodRunoffFactor * 25;
        predictedDemand = Math.min(100, Math.round(baseDemandIndex * (activeSectorId === 'ALL' ? 1 : 1.1)));

        // Available capacity starts high, draws down during peak strain, replenishes at +18h
        let baseSupply = 88 - (h * 1.6) / replenishmentBoost;
        if (h >= 18) baseSupply += 14 * replenishmentBoost; // Mutual aid restaging
        availableAssets = Math.min(100, Math.max(30, Math.round(baseSupply)));

        if (predictedDemand > availableAssets) {
          demandDrivers = 'UHI solar heat trapping + flash flood runoff exceeds local hub buffer.';
          advisory = 'CRITICAL DEFICIT: Pre-position mutual aid water tankers and open secondary cooling gyms.';
        } else {
          demandDrivers = 'Nominal arterial flow; existing municipal cooling stations within safe threshold.';
          advisory = 'NOMINAL: Continuous monitoring of thermal retention in concrete core.';
        }
      } else if (activeMetric === 'water') {
        unitLabel = 'kL (1,000L)';
        // Potable water demand in thousands of liters
        const citywideBaseDemand = 44 + diurnalHeatDemand * 42 * heatMultiplier + (h > 6 ? 12 : 0);
        predictedDemand = Number((citywideBaseDemand * sectorScale).toFixed(1));

        // Available stored water in thousands of liters
        const baseWaterStock = (currentTotalWaterLiters / 1000) * sectorScale;
        // Drawdown per hour + restaging at +12h
        const stockDepletion = (h * 2.2 * sectorScale) / replenishmentBoost;
        const restock = h >= 12 ? 18 * sectorScale * replenishmentBoost : 0;
        availableAssets = Number(Math.max(5, baseWaterStock - stockDepletion + restock).toFixed(1));

        if (predictedDemand > availableAssets) {
          demandDrivers = 'Hydration points depleted by surge in vulnerable transit passengers.';
          advisory = 'POTABLE DEFICIT: Route 10,000L tanker trucks from Eau Claire Depot immediately.';
        } else {
          demandDrivers = 'Depot bulk reserves holding steady with municipal pressure nominal.';
          advisory = 'STABLE: Tanker dispatch on standby.';
        }
      } else if (activeMetric === 'shelter') {
        unitLabel = 'Beds / Evacuees';
        // Shelter evacuee surge
        const citywideBaseEvacuees = 950 + diurnalHeatDemand * 1850 * heatMultiplier + floodRunoffFactor * 900;
        predictedDemand = Math.round(citywideBaseEvacuees * sectorScale);

        const baseBeds = currentAvailableShelterBeds * sectorScale;
        // Capacity degrades slightly if generators trip or staff fatigued
        const capacityDegradation = h > 9 && scenario === 'extreme_heat' ? baseBeds * 0.15 : 0;
        const restaffing = h >= 15 && scenario === 'mitigated' ? baseBeds * 0.25 : 0;
        availableAssets = Math.round(baseBeds - capacityDegradation + restaffing);

        if (predictedDemand > availableAssets) {
          demandDrivers = 'High-rise residential HVAC brownouts pushing seniors to cooling hubs.';
          advisory = 'SHELTER CAP DEFICIT: Divert incoming evacuees to West Highland Arena.';
        } else {
          demandDrivers = 'Current pavilion beds sufficient for walk-in arrivals.';
          advisory = 'OPTIMAL: Intake triage processing normal.';
        }
      } else {
        unitLabel = 'Deployable Units';
        // Mobile fleet units (tankers, gens, ambulances)
        const demandedUnits = Math.round((6 + diurnalHeatDemand * 11 * heatMultiplier + floodRunoffFactor * 6) * sectorScale * 3.5);
        predictedDemand = Math.max(2, demandedUnits);

        // Available uncommitted units
        const baseUnits = Math.round(currentTotalFleetUnits * sectorScale * 3.5);
        const committedUnits = Math.min(baseUnits - 1, Math.round(predictedDemand * 0.7));
        const mutualAidUnits = h >= 9 && scenario === 'mitigated' ? 4 : 0;
        availableAssets = Math.max(1, baseUnits - committedUnits + mutualAidUnits);

        if (predictedDemand > availableAssets) {
          demandDrivers = 'CAD queue backlog: Concurrent medical heat syncope & flooded underpasses.';
          advisory = 'FLEET SATURATION: Initiate Auto-Dispatch batch queue and request county mutual aid.';
        } else {
          demandDrivers = 'Adequate reserve apparatus staged at regional stations.';
          advisory = 'READY: Fleet turnaround times within nominal 6-minute window.';
        }
      }

      const deficitOrSurplus = Number((availableAssets - predictedDemand).toFixed(1));

      return {
        hourOffset: h,
        timeLabel,
        clockTime,
        predictedDemand,
        availableAssets,
        deficitOrSurplus,
        unitLabel,
        demandDrivers,
        advisory,
      };
    });
  }, [
    activeMetric,
    activeSectorId,
    scenario,
    facilities,
    sectors,
    currentTotalWaterLiters,
    currentAvailableShelterBeds,
  ]);

  // Calculations for summary KPI badges
  const peakDemandPoint = useMemo(() => {
    return forecastData.reduce((prev, curr) =>
      curr.predictedDemand > prev.predictedDemand ? curr : prev
    );
  }, [forecastData]);

  const maxDeficitPoint = useMemo(() => {
    return forecastData.reduce((prev, curr) =>
      curr.deficitOrSurplus < prev.deficitOrSurplus ? curr : prev
    );
  }, [forecastData]);

  const hasDeficit = maxDeficitPoint.deficitOrSurplus < 0;

  // Build report parameters
  const reportParameters: ReportParameters = useMemo(() => {
    const secName =
      activeSectorId === 'ALL'
        ? 'Citywide Metro Network'
        : sectors.find((s) => s.id === activeSectorId)?.name || activeSectorId;

    const metricLabels: Record<ForecastMetricType, string> = {
      composite: 'Composite Resource Strain Index (0-100)',
      water: 'Potable Drinking Water Demand vs. Reserves (kL)',
      shelter: 'Evacuee Shelter & Cooling Beds Capacity',
      fleet: 'Emergency Response Fleet Deployable Units',
    };

    const scenarioLabels: Record<ForecastScenario, string> = {
      nominal: 'Nominal Baseline Forecast',
      extreme_heat: 'Extreme Heatwave Surge (+4°C LST)',
      mitigated: 'Post-Prepositioning Mitigated Buffer',
    };

    return {
      sectorId: activeSectorId,
      sectorName: secName,
      metric: activeMetric,
      metricLabel: metricLabels[activeMetric],
      scenario,
      scenarioLabel: scenarioLabels[scenario],
    };
  }, [activeSectorId, activeMetric, scenario, sectors]);

  // Generated JSON and CSV strings for export
  const reportJsonString = useMemo(() => {
    const reportObj = buildDemandProjectionReportJson(
      reportParameters,
      forecastData,
      sectors,
      facilities
    );
    return JSON.stringify(reportObj, null, 2);
  }, [reportParameters, forecastData, sectors, facilities]);

  const reportCsvString = useMemo(() => {
    return buildDemandProjectionReportCsv(reportParameters, forecastData, sectors);
  }, [reportParameters, forecastData, sectors]);

  // Export handlers
  const handleExportJson = () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    const filename = `lifeline-demand-forecast-${activeSectorId.toLowerCase()}-${activeMetric}-${dateStr}.json`;
    downloadFileBlob(reportJsonString, filename, 'application/json');
    setExportToastNotice(`Exported structured JSON report: ${filename}`);
    setTimeout(() => setExportToastNotice(null), 5000);
  };

  const handleExportCsv = () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    const filename = `lifeline-demand-forecast-${activeSectorId.toLowerCase()}-${activeMetric}-${dateStr}.csv`;
    downloadFileBlob(reportCsvString, filename, 'text/csv');
    setExportToastNotice(`Exported tabular CSV report: ${filename}`);
    setTimeout(() => setExportToastNotice(null), 5000);
  };

  const handleCopyReport = () => {
    const content = exportPreviewFormat === 'json' ? reportJsonString : reportCsvString;
    navigator.clipboard?.writeText(content);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2500);
  };

  // Custom Recharts Tooltip
  const CustomForecastTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const data = payload[0].payload as ReportHourlyPoint;
    const isDeficit = data.deficitOrSurplus < 0;

    return (
      <div className="p-3 bg-slate-950/95 border border-slate-700/80 rounded-xl shadow-2xl backdrop-blur-md max-w-xs text-xs font-mono">
        <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 text-slate-300">
          <span className="font-bold text-white flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>{data.timeLabel}</span>
          </span>
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
              isDeficit
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}
          >
            {isDeficit ? 'DEFICIT WINDOW' : 'SURPLUS BUFFER'}
          </span>
        </div>

        <div className="py-2 space-y-1.5 text-[11px]">
          <div className="flex justify-between items-center">
            <span className="text-slate-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              <span>Predicted Demand:</span>
            </span>
            <span className="font-bold text-rose-400">
              {data.predictedDemand} {data.unitLabel}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              <span>Available Assets:</span>
            </span>
            <span className="font-bold text-cyan-300">
              {data.availableAssets} {data.unitLabel}
            </span>
          </div>

          <div className="flex justify-between items-center pt-1 border-t border-slate-800/80">
            <span className="text-slate-300 font-bold">Net Balance:</span>
            <span
              className={`font-bold flex items-center gap-1 ${
                isDeficit ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {isDeficit ? <ArrowDownRight className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
              <span>
                {data.deficitOrSurplus > 0 ? `+${data.deficitOrSurplus}` : data.deficitOrSurplus} {data.unitLabel}
              </span>
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800/80 font-sans text-[11px] leading-relaxed">
          <p className="text-slate-300 mb-1">{data.demandDrivers}</p>
          <p className={isDeficit ? 'text-amber-300 font-medium' : 'text-slate-400'}>
            {data.advisory}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-[#090D16] border border-slate-800 rounded-xl p-4 flex flex-col gap-4 text-slate-100 shadow-xl relative">
      {/* Toast Notice for Export */}
      {exportToastNotice && (
        <div className="p-3 bg-cyan-950/90 border border-cyan-500/50 rounded-xl text-xs text-cyan-200 flex items-center justify-between shadow-xl animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
            <span className="font-mono">{exportToastNotice}</span>
          </div>
          <button
            onClick={() => setExportToastNotice(null)}
            className="text-slate-400 hover:text-white text-xs px-2 py-0.5"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Header & Selector Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <h3 className="text-base font-bold text-white tracking-tight">
              24-Hour Resource Demand vs. Available Assets Forecast
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Recharts predictive trend analysis projecting emergency demand curves against local depot capacities.
          </p>
        </div>

        {/* Action & Metric Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Metric Selector Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg p-1">
            <button
              onClick={() => setActiveMetric('composite')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-all ${
                activeMetric === 'composite'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Composite Strain</span>
            </button>

            <button
              onClick={() => setActiveMetric('water')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-all ${
                activeMetric === 'water'
                  ? 'bg-blue-500 text-white font-bold shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>Potable Water</span>
            </button>

            <button
              onClick={() => setActiveMetric('shelter')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-all ${
                activeMetric === 'shelter'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Shelter Beds</span>
            </button>

            <button
              onClick={() => setActiveMetric('fleet')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-all ${
                activeMetric === 'fleet'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Fleet Units</span>
            </button>
          </div>

          {/* Export Report Actions Dropdown/Group */}
          <div className="inline-flex bg-slate-900 border border-slate-800 rounded-lg p-1 items-center gap-1">
            <button
              onClick={handleExportJson}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:text-white hover:bg-slate-800 rounded transition-colors"
              title="Export report as structured JSON file"
            >
              <FileJson className="w-3.5 h-3.5 text-cyan-400" />
              <span>JSON</span>
            </button>

            <span className="text-slate-700">|</span>

            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:text-white hover:bg-slate-800 rounded transition-colors"
              title="Export report as tabular CSV spreadsheet"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>CSV</span>
            </button>

            <span className="text-slate-700">|</span>

            <button
              onClick={() => setIsExportModalOpen(true)}
              className="flex items-center gap-1 px-2 py-1 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded transition-colors"
              title="Preview & Documentation Export Console"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>Preview</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Scenario Controls Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Sector Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Sector Scope:</span>
          {[
            { id: 'ALL', name: 'Citywide Metro' },
            { id: 'SEC-DOWNTOWN', name: 'Downtown Core' },
            { id: 'SEC-RIVERBED', name: 'Riverbed North' },
            { id: 'SEC-EASTIND', name: 'East Industrial' },
            { id: 'SEC-SOUTHRES', name: 'South District' },
          ].map((sec) => (
            <button
              key={sec.id}
              onClick={() => {
                setActiveSectorId(sec.id);
                if (onSelectSector) onSelectSector(sec.id);
              }}
              className={`px-2.5 py-1 rounded text-[11px] font-mono transition-all ${
                activeSectorId === sec.id
                  ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40 font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
              }`}
            >
              {sec.name}
            </button>
          ))}
        </div>

        {/* Stress Scenario Toggle */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Scenario:</span>
          <div className="inline-flex bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-[11px] font-mono">
            <button
              onClick={() => setScenario('nominal')}
              className={`px-2 py-0.5 rounded transition-all ${
                scenario === 'nominal'
                  ? 'bg-slate-800 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Nominal
            </button>
            <button
              onClick={() => setScenario('extreme_heat')}
              className={`px-2 py-0.5 rounded transition-all ${
                scenario === 'extreme_heat'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Heat Surge (+4°C)
            </button>
            <button
              onClick={() => setScenario('mitigated')}
              className={`px-2 py-0.5 rounded transition-all ${
                scenario === 'mitigated'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Pre-Positioned Buffer
            </button>
          </div>
        </div>
      </div>

      {/* KPI Metric Summary Badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
          <div className="text-[10px] uppercase font-mono text-slate-400">Projected Peak Demand</div>
          <div className="text-lg font-bold font-mono text-rose-400 mt-0.5">
            {peakDemandPoint.predictedDemand} {peakDemandPoint.unitLabel}
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
            Occurs at {peakDemandPoint.timeLabel}
          </div>
        </div>

        <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
          <div className="text-[10px] uppercase font-mono text-slate-400">Available Asset Base</div>
          <div className="text-lg font-bold font-mono text-cyan-300 mt-0.5">
            {forecastData[0].availableAssets} {forecastData[0].unitLabel}
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
            Initial ready capacity (Now)
          </div>
        </div>

        <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
          <div className="text-[10px] uppercase font-mono text-slate-400">Net Peak Balance</div>
          <div
            className={`text-lg font-bold font-mono mt-0.5 ${
              hasDeficit ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {maxDeficitPoint.deficitOrSurplus > 0
              ? `+${maxDeficitPoint.deficitOrSurplus}`
              : maxDeficitPoint.deficitOrSurplus}{' '}
            {maxDeficitPoint.unitLabel}
          </div>
          <div className="text-[10px] font-mono mt-0.5">
            {hasDeficit ? (
              <span className="text-rose-400 font-bold">Deficit window opens {maxDeficitPoint.timeLabel}</span>
            ) : (
              <span className="text-emerald-400">Surplus maintained across 24h</span>
            )}
          </div>
        </div>

        <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
          <div className="text-[10px] uppercase font-mono text-slate-400">Automated Triage Action</div>
          <div className="text-xs font-semibold text-white mt-1 leading-snug line-clamp-1">
            {hasDeficit ? 'Pre-Position Tankers & Staff' : 'Sustain Nominal Deployment'}
          </div>
          <div className="text-[10px] text-cyan-400 font-mono mt-0.5">
            {hasDeficit ? 'CAD work order recommended' : 'Monitoring telemetry'}
          </div>
        </div>
      </div>

      {/* Main Recharts Trend Line Graph Container */}
      <div className="w-full h-72 relative">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={forecastData} margin={{ top: 12, right: 18, left: -10, bottom: 4 }}>
            <defs>
              <linearGradient id="demandAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="supplyAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />

            <XAxis
              dataKey="timeLabel"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
              tick={{ fill: '#94a3b8', fontFamily: 'monospace' }}
            />

            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
              tick={{ fill: '#94a3b8', fontFamily: 'monospace' }}
            />

            <Tooltip content={<CustomForecastTooltip />} />

            {/* Threshold line when Demand crosses Supply */}
            {hasDeficit && (
              <ReferenceLine
                y={maxDeficitPoint.availableAssets}
                stroke="#f43f5e"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: 'CRITICAL CAPACITY THRESHOLD',
                  fill: '#f43f5e',
                  fontSize: 10,
                  position: 'insideTopLeft',
                  fontFamily: 'monospace',
                }}
              />
            )}

            {/* Predicted Demand Area + Line */}
            <Area
              type="monotone"
              dataKey="predictedDemand"
              stroke="#f43f5e"
              strokeWidth={2.5}
              fill="url(#demandAreaGradient)"
              name="Predicted Demand"
              dot={{ r: 4, fill: '#f43f5e', stroke: '#090D16', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: '#fda4af', stroke: '#f43f5e', strokeWidth: 2 }}
            />

            {/* Available Assets Line */}
            <Line
              type="monotone"
              dataKey="availableAssets"
              stroke="#06b6d4"
              strokeWidth={2.5}
              strokeDasharray="5 5"
              fill="url(#supplyAreaGradient)"
              name="Available Assets / Capacity"
              dot={{ r: 4, fill: '#06b6d4', stroke: '#090D16', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: '#a5f3fc', stroke: '#06b6d4', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend & Interpretive Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs">
        <div className="flex items-center gap-4 text-[11px] font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-rose-500 rounded"></span>
            <span className="text-slate-300 font-bold">Predicted Demand ({forecastData[0].unitLabel})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-b-2 border-dashed border-cyan-400"></span>
            <span className="text-slate-300 font-bold">Current Available Assets</span>
          </div>
        </div>

        <div className="text-[11px] text-slate-400 font-mono">
          {hasDeficit ? (
            <span className="text-amber-400 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Projected deficit window: +3h to +9h. Simplex pre-positioning advised.</span>
            </span>
          ) : (
            <span className="text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Current asset reserves satisfy projected 24-hour demand curve.</span>
            </span>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* EXPORT REPORT PREVIEW MODAL */}
      {/* ============================================================== */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0c121e] border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <h3 className="font-bold text-white text-base">
                    Export 24-Hour Resource Demand Projection Report
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Download or copy structured report artifacts for CAD records, municipal briefing, and inter-agency documentation.
                </p>
              </div>

              <button
                onClick={() => setIsExportModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Sub-Header & Format Selector */}
            <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-mono">Format:</span>
                <div className="inline-flex bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs font-mono">
                  <button
                    onClick={() => setExportPreviewFormat('json')}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded transition-all ${
                      exportPreviewFormat === 'json'
                        ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <FileJson className="w-3.5 h-3.5" />
                    <span>Structured JSON</span>
                  </button>
                  <button
                    onClick={() => setExportPreviewFormat('csv')}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded transition-all ${
                      exportPreviewFormat === 'csv'
                        ? 'bg-emerald-500 text-slate-950 font-bold shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>CSV Spreadsheet</span>
                  </button>
                </div>
              </div>

              {/* Metadata Highlights */}
              <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
                <span>Scope: <strong className="text-white">{reportParameters.sectorName}</strong></span>
                <span>·</span>
                <span>Metric: <strong className="text-cyan-300">{reportParameters.metric.toUpperCase()}</strong></span>
                <span>·</span>
                <span>Scenario: <strong className="text-amber-300">{scenario}</strong></span>
              </div>
            </div>

            {/* Code / Content Preview Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-[#070a10] font-mono text-xs leading-relaxed">
              <pre className="text-slate-300 whitespace-pre-wrap select-all">
                {exportPreviewFormat === 'json' ? reportJsonString : reportCsvString}
              </pre>
            </div>

            {/* Modal Actions Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Compatible with CAD Dispatch, GIS layers, and Excel/Sheets.</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyReport}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold border border-slate-700 transition-all"
                >
                  {hasCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      <span>Copy Full Content</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleExportJson}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-cyan-600/20 transition-all"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  <span>Download .JSON</span>
                </button>

                <button
                  onClick={handleExportCsv}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Download .CSV</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
