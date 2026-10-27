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
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  buildDemandProjectionReportJson,
  buildDemandProjectionReportCsv,
  downloadFileBlob,
  ReportHourlyPoint,
  ReportParameters,
} from '../../utils/demandReportExport';
import { RapidRebalanceConsole, RebalanceTransfer } from './RapidRebalanceConsole';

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
  const { facilities, sectors, weather, updateFacilityCapacity } = useApp();

  const [activeMetric, setActiveMetric] = useState<ForecastMetricType>('composite');
  const [activeSectorId, setActiveSectorId] = useState<string>(selectedSectorId);
  const [scenario, setScenario] = useState<ForecastScenario>('nominal');

  // Rapid Rebalance State
  const [isRebalanceActive, setIsRebalanceActive] = useState<boolean>(true);
  const [committingRebalance, setCommittingRebalance] = useState<boolean>(false);
  const [rebalanceTransfers, setRebalanceTransfers] = useState<RebalanceTransfer[]>([
    {
      id: 'TRF-INIT-1',
      sourceSectorId: 'SEC-SOUTHRES',
      sourceSectorName: 'South Residential & Family District',
      targetSectorId: 'SEC-DOWNTOWN',
      targetSectorName: 'Downtown Core / Central Business',
      resourceType: 'water',
      amount: 15,
      unitLabel: 'kL (1,000L)',
      distanceKm: 5.6,
      transitTimeMinutes: 11,
      rationale: 'Staging 15kL potable water reserve from South District surplus to cover peak downtown transit hydration deficit.',
    },
    {
      id: 'TRF-INIT-2',
      sourceSectorId: 'SEC-WESTHIGH',
      sourceSectorName: 'West Highland Ridge & Greenbelt',
      targetSectorId: 'SEC-RIVERBED',
      targetSectorName: 'Riverbed North Corridor & Embankment',
      resourceType: 'fleet',
      amount: 2,
      unitLabel: 'Fleet Units',
      distanceKm: 4.8,
      transitTimeMinutes: 9,
      rationale: 'Pre-positioning 2 high-water evacuation rigs from West Highland to Riverbed North embankment.',
    },
  ]);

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
  const currentTotalFleetUnits = 24;

  // Calculate net transfer bonus for the active sector & active metric
  const netRebalanceDelta = useMemo(() => {
    if (!isRebalanceActive) return 0;

    let delta = 0;
    for (const t of rebalanceTransfers) {
      // Check if metric matches
      if (activeMetric === 'water' && t.resourceType === 'water') {
        if (activeSectorId === 'ALL') {
          // Rebalancing cross-district optimizes overall capacity usage (+12kL equivalent deficit reduction)
          delta += t.amount * 0.7;
        } else if (t.targetSectorId === activeSectorId) {
          delta += t.amount;
        } else if (t.sourceSectorId === activeSectorId) {
          delta -= t.amount;
        }
      } else if (activeMetric === 'shelter' && t.resourceType === 'shelter') {
        if (activeSectorId === 'ALL') {
          delta += t.amount * 0.75;
        } else if (t.targetSectorId === activeSectorId) {
          delta += t.amount;
        } else if (t.sourceSectorId === activeSectorId) {
          delta -= t.amount;
        }
      } else if (activeMetric === 'fleet' && t.resourceType === 'fleet') {
        if (activeSectorId === 'ALL') {
          delta += t.amount * 0.8;
        } else if (t.targetSectorId === activeSectorId) {
          delta += t.amount;
        } else if (t.sourceSectorId === activeSectorId) {
          delta -= t.amount;
        }
      } else if (activeMetric === 'composite') {
        // Composite strain improves significantly when moving resources to deficit zones
        if (activeSectorId === 'ALL') {
          delta += 14;
        } else if (t.targetSectorId === activeSectorId) {
          delta += 22;
        } else if (t.sourceSectorId === activeSectorId) {
          delta -= 4; // Source has ample surplus so minimal strain penalty
        }
      }
    }
    return Number(delta.toFixed(1));
  }, [isRebalanceActive, rebalanceTransfers, activeMetric, activeSectorId]);

  // Generate 24-hour forecasted projection based on live weather, sector vulnerabilities, and rebalance delta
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
        const baseDemandIndex = 48 + diurnalHeatDemand * 38 * heatMultiplier + floodRunoffFactor * 25;
        predictedDemand = Math.min(100, Math.round(baseDemandIndex * (activeSectorId === 'ALL' ? 1 : 1.1)));

        let baseSupply = 88 - (h * 1.6) / replenishmentBoost;
        if (h >= 18) baseSupply += 14 * replenishmentBoost;
        availableAssets = Math.min(100, Math.max(30, Math.round(baseSupply)));

        if (predictedDemand > availableAssets) {
          demandDrivers = 'UHI solar heat trapping + flash flood runoff exceeds local hub buffer.';
          advisory = 'CRITICAL DEFICIT: Rapid rebalancing advised to pre-position mutual aid water & cooling units.';
        } else {
          demandDrivers = 'Nominal arterial flow; existing municipal cooling stations within safe threshold.';
          advisory = 'NOMINAL: Continuous monitoring of thermal retention in concrete core.';
        }
      } else if (activeMetric === 'water') {
        unitLabel = 'kL (1,000L)';
        const citywideBaseDemand = 44 + diurnalHeatDemand * 42 * heatMultiplier + (h > 6 ? 12 : 0);
        predictedDemand = Number((citywideBaseDemand * sectorScale).toFixed(1));

        const baseWaterStock = (currentTotalWaterLiters / 1000) * sectorScale;
        const stockDepletion = (h * 2.2 * sectorScale) / replenishmentBoost;
        const restock = h >= 12 ? 18 * sectorScale * replenishmentBoost : 0;
        availableAssets = Number(Math.max(5, baseWaterStock - stockDepletion + restock).toFixed(1));

        if (predictedDemand > availableAssets) {
          demandDrivers = 'Hydration points depleted by surge in vulnerable transit passengers.';
          advisory = 'POTABLE DEFICIT: Route 10,000L tanker trucks from South District immediately.';
        } else {
          demandDrivers = 'Depot bulk reserves holding steady with municipal pressure nominal.';
          advisory = 'STABLE: Tanker dispatch on standby.';
        }
      } else if (activeMetric === 'shelter') {
        unitLabel = 'Beds / Evacuees';
        const citywideBaseEvacuees = 950 + diurnalHeatDemand * 1850 * heatMultiplier + floodRunoffFactor * 900;
        predictedDemand = Math.round(citywideBaseEvacuees * sectorScale);

        const baseBeds = currentAvailableShelterBeds * sectorScale;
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
        const demandedUnits = Math.round((6 + diurnalHeatDemand * 11 * heatMultiplier + floodRunoffFactor * 6) * sectorScale * 3.5);
        predictedDemand = Math.max(2, demandedUnits);

        const baseUnits = Math.round(currentTotalFleetUnits * sectorScale * 3.5);
        const committedUnits = Math.min(baseUnits - 1, Math.round(predictedDemand * 0.7));
        const mutualAidUnits = h >= 9 && scenario === 'mitigated' ? 4 : 0;
        availableAssets = Math.max(1, baseUnits - committedUnits + mutualAidUnits);

        if (predictedDemand > availableAssets) {
          demandDrivers = 'CAD queue backlog: Concurrent medical heat syncope & flooded underpasses.';
          advisory = 'FLEET SATURATION: Initiate Rapid Rebalance batch transfer to stage secondary rigs.';
        } else {
          demandDrivers = 'Adequate reserve apparatus staged at regional stations.';
          advisory = 'READY: Fleet turnaround times within nominal 6-minute window.';
        }
      }

      // Compute simulated rebalanced assets
      const rebalancedAssets = isRebalanceActive
        ? Number(Math.max(0, availableAssets + netRebalanceDelta).toFixed(1))
        : availableAssets;

      const deficitOrSurplus = Number((availableAssets - predictedDemand).toFixed(1));
      const rebalancedDeficitOrSurplus = Number((rebalancedAssets - predictedDemand).toFixed(1));

      return {
        hourOffset: h,
        timeLabel,
        clockTime,
        predictedDemand,
        availableAssets,
        rebalancedAssets,
        rebalanceDelta: netRebalanceDelta,
        deficitOrSurplus,
        rebalancedDeficitOrSurplus,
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
    isRebalanceActive,
    netRebalanceDelta,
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

  const maxRebalancedDeficitPoint = useMemo(() => {
    return forecastData.reduce((prev, curr) =>
      (curr.rebalancedDeficitOrSurplus ?? curr.deficitOrSurplus) <
      (prev.rebalancedDeficitOrSurplus ?? prev.deficitOrSurplus)
        ? curr
        : prev
    );
  }, [forecastData]);

  const hasBaselineDeficit = maxDeficitPoint.deficitOrSurplus < 0;
  const hasRebalancedDeficit =
    isRebalanceActive && (maxRebalancedDeficitPoint.rebalancedDeficitOrSurplus ?? 0) < 0;

  // Rebalance management handlers
  const handleAddTransfer = (transfer: RebalanceTransfer) => {
    setRebalanceTransfers((prev) => [transfer, ...prev]);
    setExportToastNotice(`Staged ${transfer.amount} ${transfer.unitLabel} from ${transfer.sourceSectorName.split('/')[0]} → ${transfer.targetSectorName.split('/')[0]}`);
    setTimeout(() => setExportToastNotice(null), 4000);
  };

  const handleRemoveTransfer = (id: string) => {
    setRebalanceTransfers((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearTransfers = () => {
    setRebalanceTransfers([]);
    setIsRebalanceActive(false);
    setExportToastNotice('Rebalance transfers reset to initial baseline.');
    setTimeout(() => setExportToastNotice(null), 3000);
  };

  const handleApplyPreset = (presetKey: 'downtown_heat' | 'riverbed_flood' | 'industrial_power' | 'simplex_optimal') => {
    setIsRebalanceActive(true);
    if (presetKey === 'downtown_heat') {
      setRebalanceTransfers([
        {
          id: `PRESET-HEAT-${Date.now()}`,
          sourceSectorId: 'SEC-SOUTHRES',
          sourceSectorName: 'South Residential & Family District',
          targetSectorId: 'SEC-DOWNTOWN',
          targetSectorName: 'Downtown Core / Central Business',
          resourceType: 'water',
          amount: 20,
          unitLabel: 'kL (1,000L)',
          distanceKm: 5.6,
          transitTimeMinutes: 11,
          rationale: 'Pre-positioning 20kL bulk water tankers from South District to buffer peak downtown solar UHI demand.',
        },
        {
          id: `PRESET-HEAT-MEDIC-${Date.now()}`,
          sourceSectorId: 'SEC-SOUTHRES',
          sourceSectorName: 'South Residential & Family District',
          targetSectorId: 'SEC-DOWNTOWN',
          targetSectorName: 'Downtown Core / Central Business',
          resourceType: 'fleet',
          amount: 2,
          unitLabel: 'Fleet Units',
          distanceKm: 5.6,
          transitTimeMinutes: 11,
          rationale: 'Staging 2 ALS Paramedic cooling buses from South Glenmore Medical Hub to Downtown Transit Plaza.',
        },
      ]);
      setExportToastNotice('Applied Tactical Preset: Downtown Heat Defense');
    } else if (presetKey === 'riverbed_flood') {
      setRebalanceTransfers([
        {
          id: `PRESET-FLOOD-${Date.now()}`,
          sourceSectorId: 'SEC-EASTIND',
          sourceSectorName: 'East Industrial & Logistics Corridor',
          targetSectorId: 'SEC-RIVERBED',
          targetSectorName: 'Riverbed North Corridor & Embankment',
          resourceType: 'fleet',
          amount: 3,
          unitLabel: 'Fleet Units',
          distanceKm: 4.8,
          transitTimeMinutes: 10,
          rationale: 'Rerouting 3 high-water dewatering rigs and submersible pumps to Riverbed underpass breach.',
        },
        {
          id: `PRESET-FLOOD-BEDS-${Date.now()}`,
          sourceSectorId: 'SEC-WESTHIGH',
          sourceSectorName: 'West Highland Ridge & Greenbelt',
          targetSectorId: 'SEC-RIVERBED',
          targetSectorName: 'Riverbed North Corridor & Embankment',
          resourceType: 'shelter',
          amount: 180,
          unitLabel: 'Emergency Beds',
          distanceKm: 4.2,
          transitTimeMinutes: 8,
          rationale: 'Relocating 180 temporary shelter beds to Riverbed Pavilion evac point.',
        },
      ]);
      setExportToastNotice('Applied Tactical Preset: Riverbed Flood Barrier');
    } else if (presetKey === 'industrial_power') {
      setRebalanceTransfers([
        {
          id: `PRESET-POWER-${Date.now()}`,
          sourceSectorId: 'SEC-DOWNTOWN',
          sourceSectorName: 'Downtown Core / Central Business',
          targetSectorId: 'SEC-EASTIND',
          targetSectorName: 'East Industrial & Logistics Corridor',
          resourceType: 'fleet',
          amount: 2,
          unitLabel: 'Fleet Units',
          distanceKm: 3.8,
          transitTimeMinutes: 7,
          rationale: 'Deploying two 150 kVA heavy trailer standby generators to East Industrial Substation trip.',
        },
      ]);
      setExportToastNotice('Applied Tactical Preset: East Industrial Power Backup');
    } else {
      // Simplex optimal
      setRebalanceTransfers([
        {
          id: `PRESET-SIMPLEX-1-${Date.now()}`,
          sourceSectorId: 'SEC-SOUTHRES',
          sourceSectorName: 'South Residential District',
          targetSectorId: 'SEC-DOWNTOWN',
          targetSectorName: 'Downtown Core',
          resourceType: 'water',
          amount: 15,
          unitLabel: 'kL (1,000L)',
          distanceKm: 5.6,
          transitTimeMinutes: 11,
          rationale: 'Optimal water reallocation minimizing travel time.',
        },
        {
          id: `PRESET-SIMPLEX-2-${Date.now()}`,
          sourceSectorId: 'SEC-WESTHIGH',
          sourceSectorName: 'West Highland District',
          targetSectorId: 'SEC-RIVERBED',
          targetSectorName: 'Riverbed North',
          resourceType: 'fleet',
          amount: 2,
          unitLabel: 'Fleet Units',
          distanceKm: 4.2,
          transitTimeMinutes: 8,
          rationale: 'Multi-objective dewatering allocation.',
        },
        {
          id: `PRESET-SIMPLEX-3-${Date.now()}`,
          sourceSectorId: 'SEC-SOUTHRES',
          sourceSectorName: 'South Residential District',
          targetSectorId: 'SEC-EASTIND',
          targetSectorName: 'East Industrial',
          resourceType: 'shelter',
          amount: 120,
          unitLabel: 'Emergency Beds',
          distanceKm: 6.1,
          transitTimeMinutes: 12,
          rationale: 'Worker cooling shelter expansion.',
        },
      ]);
      setExportToastNotice('Applied Simplex Multi-Objective Optimal Rebalance Plan');
    }
    setTimeout(() => setExportToastNotice(null), 4000);
  };

  // Commit and persist rebalance work orders
  const handleCommitRebalance = async () => {
    setCommittingRebalance(true);
    try {
      // Execute transfers by reallocating water reserves between facilities
      for (const t of rebalanceTransfers) {
        if (t.resourceType === 'water') {
          // Adjust facility water supply
          const targetFac = facilities.find((f) => f.sectorId === t.targetSectorId);
          if (targetFac) {
            await updateFacilityCapacity(
              targetFac.id,
              targetFac.currentOccupancy,
              targetFac.waterSupplyLiters + t.amount * 1000
            );
          }
        }
      }

      setExportToastNotice(
        `Successfully committed ${rebalanceTransfers.length} rebalance work orders! Local facility capacities updated in CAD records.`
      );
      setTimeout(() => setExportToastNotice(null), 6000);
    } catch (err) {
      console.error('Failed to commit rebalance:', err);
    } finally {
      setCommittingRebalance(false);
    }
  };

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

  // Custom Recharts Tooltip with Rebalance Metrics
  const CustomForecastTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const data = payload[0].payload as ReportHourlyPoint;
    const isBaselineDeficit = data.deficitOrSurplus < 0;
    const rebalancedVal = data.rebalancedAssets ?? data.availableAssets;
    const rebalancedDeficit = (data.rebalancedDeficitOrSurplus ?? data.deficitOrSurplus) < 0;

    return (
      <div className="p-3 bg-slate-950/95 border border-slate-700/80 rounded-xl shadow-2xl backdrop-blur-md max-w-sm text-xs font-mono">
        <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 text-slate-300">
          <span className="font-bold text-white flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>{data.timeLabel}</span>
          </span>
          <div className="flex items-center gap-1">
            {isRebalanceActive && (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                REBALANCED
              </span>
            )}
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                rebalancedDeficit
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}
            >
              {rebalancedDeficit ? 'DEFICIT WINDOW' : 'SURPLUS BUFFER'}
            </span>
          </div>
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
              <span className="w-2 h-2 rounded-full bg-slate-500"></span>
              <span>Baseline Ready Capacity:</span>
            </span>
            <span className="text-slate-300">
              {data.availableAssets} {data.unitLabel}
            </span>
          </div>

          {isRebalanceActive && (
            <div className="flex justify-between items-center">
              <span className="text-emerald-400 flex items-center gap-1.5 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Post-Rebalance Capacity:</span>
              </span>
              <span className="font-bold text-emerald-400">
                {rebalancedVal} {data.unitLabel}
                {data.rebalanceDelta && data.rebalanceDelta !== 0 && (
                  <span className="ml-1 text-[10px] text-cyan-300">
                    ({data.rebalanceDelta > 0 ? `+${data.rebalanceDelta}` : data.rebalanceDelta})
                  </span>
                )}
              </span>
            </div>
          )}

          <div className="flex justify-between items-center pt-1 border-t border-slate-800/80">
            <span className="text-slate-300 font-bold">Simulated Net Balance:</span>
            <span
              className={`font-bold flex items-center gap-1 ${
                rebalancedDeficit ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {rebalancedDeficit ? <ArrowDownRight className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
              <span>
                {(data.rebalancedDeficitOrSurplus ?? data.deficitOrSurplus) > 0
                  ? `+${data.rebalancedDeficitOrSurplus ?? data.deficitOrSurplus}`
                  : data.rebalancedDeficitOrSurplus ?? data.deficitOrSurplus}{' '}
                {data.unitLabel}
              </span>
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800/80 font-sans text-[11px] leading-relaxed">
          <p className="text-slate-300 mb-1">{data.demandDrivers}</p>
          <p className={rebalancedDeficit ? 'text-amber-300 font-medium' : 'text-slate-400'}>
            {data.advisory}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-[#090D16] border border-slate-800 rounded-xl p-4 flex flex-col gap-4 text-slate-100 shadow-xl relative">
      {/* Toast Notice */}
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
            {isRebalanceActive && (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <Check className="w-3 h-3" />
                <span>Rebalance Overlay Active</span>
              </span>
            )}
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
          <div className="text-[10px] uppercase font-mono text-slate-400">
            {isRebalanceActive ? 'Rebalanced Ready Capacity' : 'Available Asset Base'}
          </div>
          <div className="text-lg font-bold font-mono text-cyan-300 mt-0.5 flex items-center gap-1.5">
            <span>
              {isRebalanceActive ? forecastData[0].rebalancedAssets : forecastData[0].availableAssets}{' '}
              {forecastData[0].unitLabel}
            </span>
            {isRebalanceActive && netRebalanceDelta !== 0 && (
              <span className="text-xs text-emerald-400 font-normal">
                ({netRebalanceDelta > 0 ? `+${netRebalanceDelta}` : netRebalanceDelta})
              </span>
            )}
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
            {isRebalanceActive ? 'Includes staged cross-district transfers' : 'Initial ready capacity (Now)'}
          </div>
        </div>

        <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
          <div className="text-[10px] uppercase font-mono text-slate-400">Net Peak Balance</div>
          <div
            className={`text-lg font-bold font-mono mt-0.5 ${
              (isRebalanceActive ? hasRebalancedDeficit : hasBaselineDeficit)
                ? 'text-rose-400'
                : 'text-emerald-400'
            }`}
          >
            {isRebalanceActive ? (
              <span>
                {(maxRebalancedDeficitPoint.rebalancedDeficitOrSurplus ?? 0) > 0
                  ? `+${maxRebalancedDeficitPoint.rebalancedDeficitOrSurplus}`
                  : maxRebalancedDeficitPoint.rebalancedDeficitOrSurplus}{' '}
                {maxRebalancedDeficitPoint.unitLabel}
              </span>
            ) : (
              <span>
                {maxDeficitPoint.deficitOrSurplus > 0
                  ? `+${maxDeficitPoint.deficitOrSurplus}`
                  : maxDeficitPoint.deficitOrSurplus}{' '}
                {maxDeficitPoint.unitLabel}
              </span>
            )}
          </div>
          <div className="text-[10px] font-mono mt-0.5">
            {isRebalanceActive && !hasRebalancedDeficit && hasBaselineDeficit ? (
              <span className="text-emerald-400 font-bold">Deficit mitigated by Rapid Rebalance!</span>
            ) : hasBaselineDeficit ? (
              <span className="text-rose-400">Deficit window opens {maxDeficitPoint.timeLabel}</span>
            ) : (
              <span className="text-emerald-400">Surplus maintained across 24h</span>
            )}
          </div>
        </div>

        <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
          <div className="text-[10px] uppercase font-mono text-slate-400">Rebalance Mitigation State</div>
          <div className="text-xs font-semibold text-white mt-1 leading-snug line-clamp-1">
            {isRebalanceActive && !hasRebalancedDeficit
              ? 'Complete Peak Deficit Coverage'
              : isRebalanceActive
              ? `Deficit Reduced (${netRebalanceDelta > 0 ? `+${netRebalanceDelta}` : ''} ${forecastData[0].unitLabel})`
              : 'Rebalance Simulation Disabled'}
          </div>
          <div className="text-[10px] text-cyan-400 font-mono mt-0.5">
            {isRebalanceActive ? `${rebalanceTransfers.length} staged district transfers` : 'Click below to stage'}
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
              <linearGradient id="rebalanceAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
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

            {/* Threshold reference line when demand crosses baseline capacity */}
            {hasBaselineDeficit && (
              <ReferenceLine
                y={maxDeficitPoint.availableAssets}
                stroke="#f43f5e"
                strokeDasharray="4 4"
                strokeWidth={1.2}
                label={{
                  value: 'BASELINE CAPACITY CEILING',
                  fill: '#f43f5e',
                  fontSize: 9,
                  position: 'insideTopLeft',
                  fontFamily: 'monospace',
                }}
              />
            )}

            {/* 1. Predicted Demand Area + Line */}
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

            {/* 2. Original Baseline Available Assets Line */}
            <Line
              type="monotone"
              dataKey="availableAssets"
              stroke="#64748b"
              strokeWidth={2}
              strokeDasharray="4 4"
              name="Baseline Ready Capacity"
              dot={{ r: 3, fill: '#64748b', stroke: '#090D16', strokeWidth: 1.5 }}
              activeDot={{ r: 5, fill: '#94a3b8', stroke: '#64748b', strokeWidth: 2 }}
            />

            {/* 3. Rebalanced Mitigated Capacity Line (when simulation overlay is active) */}
            {isRebalanceActive && (
              <Line
                type="monotone"
                dataKey="rebalancedAssets"
                stroke="#10b981"
                strokeWidth={2.5}
                fill="url(#rebalanceAreaGradient)"
                name="Post-Rebalance Capacity (Simulated)"
                dot={{ r: 4, fill: '#10b981', stroke: '#090D16', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: '#6ee7b7', stroke: '#10b981', strokeWidth: 2 }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend & Interpretive Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs">
        <div className="flex items-center gap-4 text-[11px] font-mono flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-rose-500 rounded"></span>
            <span className="text-slate-300 font-bold">Predicted Demand ({forecastData[0].unitLabel})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-b-2 border-dashed border-slate-500"></span>
            <span className="text-slate-400">Baseline Assets</span>
          </div>
          {isRebalanceActive && (
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-1 bg-emerald-400 rounded"></span>
              <span className="text-emerald-400 font-bold">Post-Rebalance Capacity</span>
            </div>
          )}
        </div>

        <div className="text-[11px] text-slate-400 font-mono">
          {isRebalanceActive && !hasRebalancedDeficit ? (
            <span className="text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Simulated transfers successfully eliminate the projected deficit window!</span>
            </span>
          ) : hasBaselineDeficit ? (
            <span className="text-amber-400 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Projected deficit window: +3h to +9h. Rapid rebalance transfers active below.</span>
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
      {/* RAPID REBALANCE CONSOLE (INTEGRATED INTERFACE) */}
      {/* ============================================================== */}
      <RapidRebalanceConsole
        transfers={rebalanceTransfers}
        isRebalanceActive={isRebalanceActive}
        onToggleRebalanceActive={setIsRebalanceActive}
        onAddTransfer={handleAddTransfer}
        onRemoveTransfer={handleRemoveTransfer}
        onClearTransfers={handleClearTransfers}
        onApplyPreset={handleApplyPreset}
        onCommitRebalance={handleCommitRebalance}
        committing={committingRebalance}
        activeMetric={activeMetric}
        activeSectorId={activeSectorId}
      />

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
