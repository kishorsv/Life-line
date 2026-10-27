import { SectorData, Facility } from '../types';

export interface ReportParameters {
  sectorId: string;
  sectorName: string;
  metric: string;
  metricLabel: string;
  scenario: string;
  scenarioLabel: string;
}

export interface ReportHourlyPoint {
  hourOffset: number;
  timeLabel: string;
  clockTime: string;
  predictedDemand: number;
  availableAssets: number;
  rebalancedAssets?: number;
  rebalanceDelta?: number;
  deficitOrSurplus: number;
  rebalancedDeficitOrSurplus?: number;
  unitLabel: string;
  demandDrivers: string;
  advisory: string;
}

export interface StructuredDemandReport {
  reportId: string;
  reportTitle: string;
  system: string;
  generatedAt: string;
  parameters: ReportParameters;
  summary: {
    initialAvailableCapacity: number;
    projectedPeakDemand: number;
    peakDemandHour: string;
    maximumDeficit: number;
    deficitWindow: string;
    deficitStatus: 'CRITICAL_DEFICIT' | 'SURPLUS_MAINTAINED';
    recommendedAction: string;
  };
  hourlyProjections: {
    hourOffset: number;
    timeLabel: string;
    clockTime: string;
    predictedDemand: number;
    availableAssets: number;
    netBalance: number;
    unit: string;
    status: 'DEFICIT' | 'SURPLUS';
    demandDrivers: string;
    tacticalAdvisory: string;
  }[];
  sectorVulnerabilitySnapshot: {
    sectorId: string;
    sectorName: string;
    category: string;
    population: number;
    vulnerablePopulation: number;
    surfaceTemperatureC: number;
    waterDeficitLiters: number;
    shelterAvailableBeds: number;
    roadAccessibility: string;
  }[];
}

/**
 * Builds structured JSON report object
 */
export function buildDemandProjectionReportJson(
  params: ReportParameters,
  forecastData: ReportHourlyPoint[],
  sectors: SectorData[],
  facilities: Facility[]
): StructuredDemandReport {
  const peakDemandPoint = forecastData.reduce((prev, curr) =>
    curr.predictedDemand > prev.predictedDemand ? curr : prev
  );

  const maxDeficitPoint = forecastData.reduce((prev, curr) =>
    curr.deficitOrSurplus < prev.deficitOrSurplus ? curr : prev
  );

  const hasDeficit = maxDeficitPoint.deficitOrSurplus < 0;
  const now = new Date();
  const dateStr = now.toISOString().replace(/[:.]/g, '-');
  const reportId = `RPT-DEMAND-${dateStr.slice(0, 10)}-${Math.floor(1000 + Math.random() * 9000)}`;

  const deficitHours = forecastData.filter((d) => d.deficitOrSurplus < 0);
  const deficitWindow =
    deficitHours.length > 0
      ? `${deficitHours[0].timeLabel} to ${deficitHours[deficitHours.length - 1].timeLabel}`
      : 'None (Surplus maintained)';

  return {
    reportId,
    reportTitle: '24-Hour Resource Demand vs. Available Assets Projection Report',
    system: 'LIFE-LINE CAD Emergency Management & Resource Intelligence v3.2',
    generatedAt: now.toISOString(),
    parameters: params,
    summary: {
      initialAvailableCapacity: forecastData[0]?.availableAssets ?? 0,
      projectedPeakDemand: peakDemandPoint.predictedDemand,
      peakDemandHour: peakDemandPoint.timeLabel,
      maximumDeficit: maxDeficitPoint.deficitOrSurplus,
      deficitWindow,
      deficitStatus: hasDeficit ? 'CRITICAL_DEFICIT' : 'SURPLUS_MAINTAINED',
      recommendedAction: hasDeficit
        ? 'Execute CAD Auto-Dispatch pre-positioning and mobilize mutual aid bulk water tenders.'
        : 'Sustain nominal municipal depot readiness and monitor SCADA pressure telemetry.',
    },
    hourlyProjections: forecastData.map((d) => ({
      hourOffset: d.hourOffset,
      timeLabel: d.timeLabel,
      clockTime: d.clockTime,
      predictedDemand: d.predictedDemand,
      availableAssets: d.availableAssets,
      netBalance: d.deficitOrSurplus,
      unit: d.unitLabel,
      status: d.deficitOrSurplus < 0 ? 'DEFICIT' : 'SURPLUS',
      demandDrivers: d.demandDrivers,
      tacticalAdvisory: d.advisory,
    })),
    sectorVulnerabilitySnapshot: sectors.map((s) => ({
      sectorId: s.id,
      sectorName: s.name,
      category: s.category,
      population: s.population,
      vulnerablePopulation: s.vulnerablePopulation,
      surfaceTemperatureC: s.lst,
      waterDeficitLiters: Math.max(0, s.requiredWaterLiters - s.availableWaterLiters),
      shelterAvailableBeds: s.availableShelterCapacity,
      roadAccessibility: s.roadAccessibilityStatus,
    })),
  };
}

/**
 * Builds formatted CSV report string
 */
export function buildDemandProjectionReportCsv(
  params: ReportParameters,
  forecastData: ReportHourlyPoint[],
  sectors: SectorData[]
): string {
  const now = new Date();
  const peakDemandPoint = forecastData.reduce((prev, curr) =>
    curr.predictedDemand > prev.predictedDemand ? curr : prev
  );
  const maxDeficitPoint = forecastData.reduce((prev, curr) =>
    curr.deficitOrSurplus < prev.deficitOrSurplus ? curr : prev
  );
  const hasDeficit = maxDeficitPoint.deficitOrSurplus < 0;

  const lines: string[] = [];

  // Metadata comments at top
  lines.push('# ==============================================================');
  lines.push('# LIFE-LINE CAD EMERGENCY RESOURCE INTELLIGENCE');
  lines.push('# 24-HOUR RESOURCE DEMAND VS. ASSET CAPACITY FORECAST REPORT');
  lines.push('# ==============================================================');
  lines.push(`# Generated At: ${now.toISOString()}`);
  lines.push(`# Geographic Scope: ${params.sectorName} (${params.sectorId})`);
  lines.push(`# Metric Evaluated: ${params.metricLabel}`);
  lines.push(`# Operational Scenario: ${params.scenarioLabel}`);
  lines.push(`# Projected Peak Demand: ${peakDemandPoint.predictedDemand} (${peakDemandPoint.timeLabel})`);
  lines.push(`# Max Deficit: ${maxDeficitPoint.deficitOrSurplus} ${forecastData[0]?.unitLabel ?? ''}`);
  lines.push(`# Deficit Alert State: ${hasDeficit ? 'CRITICAL DEFICIT WINDOW IDENTIFIED' : 'NOMINAL BUFFER'}`);
  lines.push('');

  // Hourly projection table header
  lines.push('"Hour Offset","Time Label","Clock Time","Predicted Demand","Available Assets","Net Balance","Unit","Deficit State","Demand Drivers","Tactical Advisory"');

  // Hourly data rows
  for (const d of forecastData) {
    const isDeficit = d.deficitOrSurplus < 0;
    const balanceStr = d.deficitOrSurplus > 0 ? `+${d.deficitOrSurplus}` : `${d.deficitOrSurplus}`;
    const escapedDrivers = d.demandDrivers.replace(/"/g, '""');
    const escapedAdvisory = d.advisory.replace(/"/g, '""');

    lines.push(
      `"${d.hourOffset}","${d.timeLabel}","${d.clockTime}","${d.predictedDemand}","${d.availableAssets}","${balanceStr}","${d.unitLabel}","${isDeficit ? 'DEFICIT' : 'SURPLUS'}","${escapedDrivers}","${escapedAdvisory}"`
    );
  }

  lines.push('');
  lines.push('# ==============================================================');
  lines.push('# SECTOR VULNERABILITY BASELINE AT FORECAST TIME');
  lines.push('# ==============================================================');
  lines.push('"Sector ID","Sector Name","Risk Category","Total Pop","Vulnerable Pop","Surface Temp (C)","Water Deficit (L)","Shelter Beds Avail","Road Status"');

  for (const s of sectors) {
    const waterDeficit = Math.max(0, s.requiredWaterLiters - s.availableWaterLiters);
    const escapedName = s.name.replace(/"/g, '""');
    lines.push(
      `"${s.id}","${escapedName}","${s.category}","${s.population}","${s.vulnerablePopulation}","${s.lst}","${waterDeficit}","${s.availableShelterCapacity}","${s.roadAccessibilityStatus}"`
    );
  }

  return lines.join('\n');
}

/**
 * Triggers safe browser blob download without window.open or window.alert
 */
export function downloadFileBlob(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
