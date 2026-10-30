import { SectorData, Facility, ThresholdBreachAlert } from '../types';

export type AlertListener = (alert: ThresholdBreachAlert) => void;

export interface AlertThresholds {
  heatRisk: number; // e.g., 85
  lst: number; // e.g., 37.5 °C
  floodRisk: number; // e.g., 85
  waterDeficit: number; // e.g., 20,000 Liters
  shelterOccupancyPct: number; // e.g., 90%
}

class AlertServiceClass {
  private listeners: Set<AlertListener> = new Set();
  private timerId: NodeJS.Timeout | null = null;
  private isRunning: boolean = false;
  private recentAlertIds: Set<string> = new Set();
  private audioEnabled: boolean = true;

  public thresholds: AlertThresholds = {
    heatRisk: 85,
    lst: 37.5,
    floodRisk: 88,
    waterDeficit: 20000,
    shelterOccupancyPct: 90,
  };

  /**
   * Configure audio notification status
   */
  public setAudioEnabled(enabled: boolean): void {
    this.audioEnabled = enabled;
  }

  public isAudioEnabled(): boolean {
    return this.audioEnabled;
  }

  /**
   * Subscribe a callback to receive live threshold breach alerts
   */
  public subscribe(listener: AlertListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Broadcast an alert to all subscribers
   */
  private notify(alert: ThresholdBreachAlert) {
    // Play subtle emergency audio chime via Web Audio API if enabled
    if (this.audioEnabled) {
      this.playEmergencyChime();
    }

    this.listeners.forEach((listener) => {
      try {
        listener(alert);
      } catch (err) {
        console.error('Error in alert subscriber callback:', err);
      }
    });
  }

  /**
   * Play an audible 2-tone tactical emergency alert chime
   */
  public playEmergencyChime() {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now); // A5
      osc.frequency.setValueAtTime(1174.66, now + 0.12); // D6
      osc.frequency.setValueAtTime(880, now + 0.24); // A5

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.45);
    } catch {
      // AudioContext might be blocked until user gesture, safely ignore
    }
  }

  /**
   * Evaluate a set of sectors & facilities against current thresholds
   */
  public evaluateRiskData(sectors: SectorData[], facilities: Facility[]) {
    const breaches: ThresholdBreachAlert[] = [];

    sectors.forEach((sec) => {
      // 1. Heat Risk Threshold
      if (sec.heatRisk >= this.thresholds.heatRisk) {
        const id = `ALERT-HEAT-${sec.id}-${Math.floor(sec.heatRisk)}`;
        if (!this.recentAlertIds.has(id)) {
          this.recentAlertIds.add(id);
          breaches.push({
            id,
            metric: 'HEAT_RISK',
            metricLabel: 'Heat Vulnerability Index',
            currentValue: `${sec.heatRisk}%`,
            thresholdValue: `${this.thresholds.heatRisk}%`,
            unit: '%',
            severity: 'CRITICAL',
            sectorId: sec.id,
            sectorName: sec.name,
            headline: `Heat Exposure Threshold Exceeded in ${sec.name}`,
            narrative: `Urban Heat Island retention has driven micro-climate exposure to ${sec.heatRisk}%. LST sensor reads ${sec.lst}°C with low canopy attenuation.`,
            recommendedAction: `Deploy mobile misting cooling buses and pre-position potable water tanker from Eau Claire Depot.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            sourceSensor: 'Landsat-9 Thermal Infrared Band 10',
          });
        }
      }

      // 2. Flood Inundation Threshold
      if (sec.floodRisk >= this.thresholds.floodRisk) {
        const id = `ALERT-FLOOD-${sec.id}-${Math.floor(sec.floodRisk)}`;
        if (!this.recentAlertIds.has(id)) {
          this.recentAlertIds.add(id);
          breaches.push({
            id,
            metric: 'FLOOD_RISK',
            metricLabel: 'River Inundation Risk',
            currentValue: `${sec.floodRisk}%`,
            thresholdValue: `${this.thresholds.floodRisk}%`,
            unit: '%',
            severity: 'CRITICAL',
            sectorId: sec.id,
            sectorName: sec.name,
            headline: `Severe River Inundation Breach in ${sec.name}`,
            narrative: `Bow River hydrometric station gauge indicates cresting +1.8m above nominal. Saturated lowlands posing imminent underpass submersion.`,
            recommendedAction: `Issue immediate evacuation notice for ground-floor residences; enforce road closure on 4th St NW bridge.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            sourceSensor: 'USGS / City Hydrometric Gauge 05BH004',
          });
        }
      }

      // 3. Water Deficit Threshold
      const waterDeficit = Math.max(0, sec.requiredWaterLiters - sec.availableWaterLiters);
      if (waterDeficit >= this.thresholds.waterDeficit) {
        const id = `ALERT-WATER-${sec.id}-${Math.floor(waterDeficit / 1000)}`;
        if (!this.recentAlertIds.has(id)) {
          this.recentAlertIds.add(id);
          breaches.push({
            id,
            metric: 'WATER_DEFICIT',
            metricLabel: 'Potable Water Deficit',
            currentValue: `${waterDeficit.toLocaleString()} L`,
            thresholdValue: `${this.thresholds.waterDeficit.toLocaleString()} L`,
            unit: 'Liters',
            severity: 'ELEVATED',
            sectorId: sec.id,
            sectorName: sec.name,
            headline: `Critical Hydration Deficit in ${sec.name}`,
            narrative: `High demand among ${sec.vulnerablePopulation.toLocaleString()} vulnerable residents has exceeded localized storage by ${waterDeficit.toLocaleString()} L.`,
            recommendedAction: `Dispatch 10,000L Tanker-05 from Station 01 directly to community shelter staging area.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            sourceSensor: 'Municipal Water Bureau SCADA Flow Telemetry',
          });
        }
      }
    });

    // Check facility capacity
    facilities.forEach((fac) => {
      const occPct = Math.round((fac.currentOccupancy / fac.totalCapacity) * 100);
      if (occPct >= this.thresholds.shelterOccupancyPct) {
        const id = `ALERT-FAC-${fac.id}-${occPct}`;
        if (!this.recentAlertIds.has(id)) {
          this.recentAlertIds.add(id);
          breaches.push({
            id,
            metric: 'SHELTER_CAPACITY',
            metricLabel: 'Facility Occupancy',
            currentValue: `${occPct}%`,
            thresholdValue: `${this.thresholds.shelterOccupancyPct}%`,
            unit: '%',
            severity: occPct >= 95 ? 'CRITICAL' : 'ELEVATED',
            sectorId: fac.sectorId,
            sectorName: fac.name,
            headline: `Facility Capacity Exhaustion at ${fac.name}`,
            narrative: `Occupancy has reached ${fac.currentOccupancy}/${fac.totalCapacity} beds (${occPct}%). Only ${fac.totalCapacity - fac.currentOccupancy} spaces remaining.`,
            recommendedAction: `Activate secondary cooling shelter overflow protocol and divert incoming citizen transit routes.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            sourceSensor: 'Facility Smart Turnstile CAD Telemetry',
          });
        }
      }
    });

    // Notify first breach
    if (breaches.length > 0) {
      this.notify(breaches[0]);
    }

    return breaches;
  }

  /**
   * Start live background polling / simulated risk prediction stream
   */
  public startLiveStream(
    getSectors: () => SectorData[],
    getFacilities: () => Facility[],
    intervalMs: number = 30000
  ) {
    if (this.isRunning) return;
    this.isRunning = true;

    this.timerId = setInterval(() => {
      const sectors = getSectors();
      const facilities = getFacilities();
      if (sectors.length > 0) {
        this.evaluateRiskData(sectors, facilities);
      }
    }, intervalMs);
  }

  /**
   * Stop background polling
   */
  public stopLiveStream() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.isRunning = false;
  }

  /**
   * Simulate an immediate live risk threshold breach drill on demand
   */
  public simulateBreach(customPreset?: 'heat' | 'flood' | 'water' | 'capacity'): ThresholdBreachAlert {
    const presets: Record<string, ThresholdBreachAlert> = {
      heat: {
        id: `ALERT-DRILL-HEAT-${Date.now()}`,
        metric: 'HEAT_RISK',
        metricLabel: 'Heat Vulnerability Index',
        currentValue: '91.4%',
        thresholdValue: '85.0%',
        unit: '%',
        severity: 'CRITICAL',
        sectorId: 'SEC-DOWNTOWN',
        sectorName: 'Downtown Core / Central Business',
        headline: 'CRITICAL THRESHOLD BREACH: Thermal Heat Index Exceeded',
        narrative: 'Landsat-9 Thermal Infrared Band 10 and roadside weather nodes reported surface temperature spike to 39.4°C (+3.8°C above safety threshold). High elder transit exposure.',
        recommendedAction: 'Pre-position 2 mobile air-conditioned cooling coaches at Olympic Plaza; broadcast public hydration alert.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        sourceSensor: 'Landsat-9 Thermal Infrared Band 10 (Live Sync)',
      },
      flood: {
        id: `ALERT-DRILL-FLOOD-${Date.now()}`,
        metric: 'FLOOD_RISK',
        metricLabel: 'River Inundation Risk',
        currentValue: '94.2%',
        thresholdValue: '88.0%',
        unit: '%',
        severity: 'CRITICAL',
        sectorId: 'SEC-RIVERBED',
        sectorName: 'Riverbed North & Lowland Corridor',
        headline: 'CRITICAL THRESHOLD BREACH: Bow River Crest Surge',
        narrative: 'Hydrometric Station 05BH004 detected rapid flood surge +1.95m over baseline. Underpass water depth now exceeds 0.9m. Bridge structure integrity risk.',
        recommendedAction: 'Enforce emergency barricades at 4th St NW bridge; re-route emergency response fleet to 14th St NW bypass corridor.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        sourceSensor: 'USGS Hydrometric Gauge 05BH004 (Real-time Sensor)',
      },
      water: {
        id: `ALERT-DRILL-WATER-${Date.now()}`,
        metric: 'WATER_DEFICIT',
        metricLabel: 'Potable Water Deficit',
        currentValue: '26,500 L',
        thresholdValue: '20,000 L',
        unit: 'Liters',
        severity: 'ELEVATED',
        sectorId: 'SEC-DOWNTOWN',
        sectorName: 'Downtown Core / Central Business',
        headline: 'ELEVATED THRESHOLD BREACH: Potable Water Reserve Depletion',
        narrative: 'Main distribution depot reserves dropped below 4-hour critical reserve margin due to concurrent cooling shelter demand surge.',
        recommendedAction: 'Dispatch Tanker-05 (10,000L capacity) immediately from Eau Claire Depot.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        sourceSensor: 'Municipal Water Distribution SCADA Telemetry',
      },
      capacity: {
        id: `ALERT-DRILL-CAP-${Date.now()}`,
        metric: 'SHELTER_CAPACITY',
        metricLabel: 'Facility Occupancy',
        currentValue: '97.7%',
        thresholdValue: '90.0%',
        unit: '%',
        severity: 'CRITICAL',
        sectorId: 'SEC-RIVERBED',
        sectorName: 'Riverbed Community Pavilion',
        headline: 'CRITICAL THRESHOLD BREACH: Shelter at Max Capacity',
        narrative: 'Riverbed Pavilion has reached 440/450 occupants (97.7%). Incoming evacuee flow requires immediate redirection to prevent crushing and medical distress.',
        recommendedAction: 'Divert incoming citizen arrivals to Memorial High School Shelter (410 beds available).',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        sourceSensor: 'Emergency Shelter Ingestion CAD Feed',
      },
    };

    const alert = presets[customPreset || 'heat'] || presets.heat;
    this.notify(alert);
    return alert;
  }
}

export const alertService = new AlertServiceClass();
