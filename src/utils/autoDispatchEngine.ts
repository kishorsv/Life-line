import {
  Facility,
  Incident,
  SectorData,
  AutoDispatchCandidate,
  AutoDispatchRecommendation,
  AutoDispatchAuditEntry,
} from '../types';

/**
 * Calculates geodesic distance between two latitude/longitude points using Haversine formula (km).
 */
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

/**
 * Calculates estimated travel ETA in minutes based on distance, emergency siren speed, and sector road status.
 */
export function calculateTravelEtaMinutes(
  distanceKm: number,
  roadAccessibilityStatus: SectorData['roadAccessibilityStatus'] = 'Fully Open'
): number {
  // Base dispatch reaction and staging time (minutes)
  const baseStagingDelay = 2.0;

  // Average emergency response speed (km/h) in urban conditions
  let effectiveSpeedKmh = 34.0;
  let detourDelay = 0;

  if (roadAccessibilityStatus === 'Partially Blocked') {
    effectiveSpeedKmh = 24.0;
    detourDelay = 2.5;
  } else if (roadAccessibilityStatus === 'Severe Closure') {
    effectiveSpeedKmh = 18.0;
    detourDelay = 6.0;
  }

  const travelMinutes = (distanceKm / effectiveSpeedKmh) * 60;
  return Math.max(2, Math.round(baseStagingDelay + travelMinutes + detourDelay));
}

/**
 * Maps incident category to asset requirements and determines if a facility is capable.
 */
export function evaluateAssetMatch(
  category: Incident['category'],
  facility: Facility
): {
  isMatch: boolean;
  assetType: string;
  assetUnitName: string;
  confidenceScore: number;
  matchNotes: string;
} {
  const facCode = facility.id.replace('FAC-', '');

  switch (category) {
    case 'Heat Stroke / Medical':
      if (facility.type === 'Medical Support' || facility.medicalStaffCount >= 6) {
        return {
          isMatch: true,
          assetType: 'Advanced Life Support (ALS) Paramedic Squad',
          assetUnitName: `MEDIC-${facCode} / ALS-Unit`,
          confidenceScore: 0.98,
          matchNotes: `Full medical surge capacity (${facility.medicalStaffCount} medics on duty).`,
        };
      }
      if (facility.medicalStaffCount > 0) {
        return {
          isMatch: true,
          assetType: 'Basic Life Support (BLS) Triage Crew',
          assetUnitName: `BLS-${facCode} First Responder`,
          confidenceScore: 0.85,
          matchNotes: `${facility.medicalStaffCount} medical staff on duty with cooling packs.`,
        };
      }
      return {
        isMatch: false,
        assetType: 'Emergency Shelter Transit Van',
        assetUnitName: `EVAC-${facCode} Transit`,
        confidenceScore: 0.45,
        matchNotes: 'General shelter without dedicated medical trauma staff.',
      };

    case 'Water Main Rupture':
      if (facility.type === 'Drinking Water Point' || facility.waterSupplyLiters >= 12000) {
        return {
          isMatch: true,
          assetType: '10,000L Potable Water Tanker Truck',
          assetUnitName: `TANKER-${facCode} (10kL)`,
          confidenceScore: 0.96,
          matchNotes: `High bulk reserve: ${facility.waterSupplyLiters.toLocaleString()} L available.`,
        };
      }
      if (facility.waterSupplyLiters >= 4000) {
        return {
          isMatch: true,
          assetType: 'Utility Water Logistics Pod (4,000L)',
          assetUnitName: `WATER-POD-${facCode}`,
          confidenceScore: 0.82,
          matchNotes: `Moderate reserves: ${facility.waterSupplyLiters.toLocaleString()} L.`,
        };
      }
      return {
        isMatch: false,
        assetType: 'Light Water Resupply Van',
        assetUnitName: `RESUPPLY-${facCode}`,
        confidenceScore: 0.4,
        matchNotes: 'Limited water reserve, auxiliary bottled supply only.',
      };

    case 'Power Grid Failure':
      if (facility.generatorOnline && facility.type === 'Drinking Water Point') {
        // High-capacity industrial depot
        return {
          isMatch: true,
          assetType: 'Mobile Diesel Standby Generator Unit (150 kVA)',
          assetUnitName: `MOBILE-GEN-${facCode}`,
          confidenceScore: 0.95,
          matchNotes: 'Auxiliary 150 kVA heavy trailer generator ready for rapid hookup.',
        };
      }
      if (facility.generatorOnline) {
        return {
          isMatch: true,
          assetType: 'Auxiliary Generator Tender (75 kVA)',
          assetUnitName: `GEN-TENDER-${facCode}`,
          confidenceScore: 0.86,
          matchNotes: 'Online facility generator with portable secondary deployable skid.',
        };
      }
      return {
        isMatch: false,
        assetType: 'General Emergency Maintenance Crew',
        assetUnitName: `UTIL-MAINT-${facCode}`,
        confidenceScore: 0.35,
        matchNotes: 'No deployable generator currently operational at this facility.',
      };

    case 'Urban Flash Flood':
      if (facility.type === 'Emergency Shelter' || facility.id === 'FAC-05') {
        return {
          isMatch: true,
          assetType: 'HAZMAT High-Water Extraction Rig & Sump Pump',
          assetUnitName: `HAZMAT-${facCode} High-Water`,
          confidenceScore: 0.94,
          matchNotes: 'Equipped with heavy water-fording gear and rapid dewatering pumps.',
        };
      }
      return {
        isMatch: true,
        assetType: 'Flood Barricade & Diversion Vehicle',
        assetUnitName: `DIVERSION-${facCode}`,
        confidenceScore: 0.72,
        matchNotes: 'Equipped for perimeter containment and road barricading.',
      };

    case 'Road Submersion':
      return {
        isMatch: true,
        assetType: 'DOT Rapid Barricade & Traffic Reroute Unit',
        assetUnitName: `TRAFFIC-REROUTE-${facCode}`,
        confidenceScore: 0.91,
        matchNotes: 'Traffic signaling, signage, and detour deployment gear on board.',
      };

    case 'Elderly Distress':
    default:
      if (facility.type === 'Cooling Center' || facility.medicalStaffCount >= 3) {
        return {
          isMatch: true,
          assetType: 'Elder Care Air-Conditioned Mobility Transit',
          assetUnitName: `COOLING-BUS-${facCode}`,
          confidenceScore: 0.97,
          matchNotes: 'Direct admission to active air-conditioned cooling hub with medical oversight.',
        };
      }
      return {
        isMatch: true,
        assetType: 'Wellness Check Emergency Car',
        assetUnitName: `WELLNESS-${facCode}`,
        confidenceScore: 0.78,
        matchNotes: 'Trained first responders for rapid geriatric hydration and check-in.',
      };
  }
}

export type TriageMode = 'balanced' | 'severity' | 'proximity';

/**
 * Core Auto-Dispatch Solver:
 * Scores and pairs incidents with the optimal facility assets based on severity and proximity.
 */
export function computeAutoDispatchPlan(
  incidents: Incident[],
  facilities: Facility[],
  sectors: SectorData[],
  options: {
    triageMode?: TriageMode;
    maxRadiusKm?: number;
    includeDispatched?: boolean;
  } = {}
): AutoDispatchRecommendation[] {
  const { triageMode = 'balanced', maxRadiusKm = 25, includeDispatched = false } = options;

  // Filter relevant incidents
  const targetIncidents = incidents.filter((inc) => {
    if (inc.status === 'RESOLVED') return false;
    if (!includeDispatched && inc.status !== 'NEW' && inc.status !== 'TRIAGED') return false;
    return true;
  });

  // Severity multipliers
  const severityMultiplierMap: Record<Incident['severity'], number> = {
    CRITICAL: 4.0,
    ELEVATED: 2.5,
    MODERATE: 1.5,
    LOW: 1.0,
  };

  const operationalFacilities = facilities.filter((f) => f.status !== 'Temporarily Closed');

  const recommendations: AutoDispatchRecommendation[] = targetIncidents.map((incident) => {
    const incSector = sectors.find((s) => s.id === incident.sectorId);
    const roadStatus = incSector?.roadAccessibilityStatus || 'Fully Open';
    const severityWeight = severityMultiplierMap[incident.severity] || 1.5;

    // Score all candidate facilities
    const candidatePool: AutoDispatchCandidate[] = operationalFacilities
      .reduce<AutoDispatchCandidate[]>((acc, fac) => {
        const distKm = calculateDistanceKm(incident.lat, incident.lng, fac.lat, fac.lng);
        if (distKm > maxRadiusKm) return acc;

        const eta = calculateTravelEtaMinutes(distKm, roadStatus);
        const assetEval = evaluateAssetMatch(incident.category, fac);

        // Scoring logic based on mode
        let score = 0;
        const proximityComponent = 100 / (1 + distKm * 0.45);
        const capabilityComponent = assetEval.isMatch ? 100 : 35;
        const etaPenalty = Math.max(0, (eta - 5) * 1.8);

        if (triageMode === 'proximity') {
          // Proximity dominates
          score = proximityComponent * 0.7 + capabilityComponent * 0.3 - etaPenalty;
        } else if (triageMode === 'severity') {
          // Severity dominates
          score = severityWeight * 30 + capabilityComponent * 0.4 + proximityComponent * 0.3 - etaPenalty;
        } else {
          // Balanced optimal
          score =
            severityWeight * 20 +
            proximityComponent * 0.45 +
            capabilityComponent * 0.35 -
            etaPenalty;
        }

        acc.push({
          facilityId: fac.id,
          facilityName: fac.name,
          facilityType: fac.type,
          assetType: assetEval.assetType,
          assetUnitName: assetEval.assetUnitName,
          distanceKm: distKm,
          etaMinutes: eta,
          matchScore: Math.max(1, Math.round(score)),
          capabilityMatch: assetEval.isMatch,
          notes: assetEval.matchNotes,
        });

        return acc;
      }, [])
      .sort((a, b) => b.matchScore - a.matchScore);

    const bestCandidate: AutoDispatchCandidate = candidatePool[0] || {
      facilityId: 'DEPOT-CENTRAL',
      facilityName: 'Central Regional Emergency Depot',
      facilityType: 'Emergency Shelter',
      assetType: 'Standard Multi-Service Emergency Unit',
      assetUnitName: 'GEN-UNIT-01',
      distanceKm: 4.5,
      etaMinutes: 12,
      matchScore: 50,
      capabilityMatch: true,
      notes: 'Default municipal reserve dispatch.',
    };

    const alternatives = candidatePool.slice(1, 3);

    // Calculate priority ranking score
    const priorityScore = Math.round(
      severityWeight * 25 + bestCandidate.matchScore * 0.5 - bestCandidate.etaMinutes * 1.2
    );

    const justification = `${bestCandidate.assetType} staged from ${bestCandidate.facilityName} (${bestCandidate.distanceKm} km, ~${bestCandidate.etaMinutes} min ETA). ${bestCandidate.notes}`;

    return {
      incidentId: incident.id,
      incidentCode: incident.code,
      incidentTitle: incident.title,
      category: incident.category,
      severity: incident.severity,
      address: incident.address,
      sectorId: incident.sectorId,
      lat: incident.lat,
      lng: incident.lng,
      status: incident.status,
      currentAssignedUnit: incident.assignedUnit,
      priorityScore,
      recommendedAsset: bestCandidate.assetType,
      selectedCandidate: bestCandidate,
      alternativeCandidates: alternatives,
      dispatchJustification: justification,
    };
  });

  // Sort recommendations by priority score descending (most urgent CAD calls first)
  return recommendations.sort((a, b) => b.priorityScore - a.priorityScore);
}

/**
 * Generates an audit record explaining the AI dispatch decision, trade-offs, and why alternatives were rejected.
 */
export function createAutoDispatchAuditEntry(
  rec: AutoDispatchRecommendation,
  chosenCandidate: AutoDispatchCandidate,
  solverStrategy: string = 'Balanced (Severity × Proximity)',
  operatorStatus: AutoDispatchAuditEntry['operatorStatus'] = 'EXECUTED'
): AutoDispatchAuditEntry {
  const isOverride = chosenCandidate.facilityId !== rec.selectedCandidate.facilityId;
  const severityMultiplier =
    rec.severity === 'CRITICAL' ? 4.0 : rec.severity === 'ELEVATED' ? 2.5 : rec.severity === 'MODERATE' ? 1.5 : 1.0;

  // Build list of rejected alternatives with reasoning
  const rejected = rec.alternativeCandidates
    .filter((alt) => alt.facilityId !== chosenCandidate.facilityId)
    .map((alt) => {
      let reason = '';
      const distDelta = (alt.distanceKm - chosenCandidate.distanceKm).toFixed(1);
      const etaDelta = alt.etaMinutes - chosenCandidate.etaMinutes;

      if (alt.etaMinutes > chosenCandidate.etaMinutes) {
        reason = `Bypassed due to longer transit time (+${etaDelta} min ETA, +${distDelta} km further).`;
      } else if (!alt.capabilityMatch && chosenCandidate.capabilityMatch) {
        reason = `Bypassed due to capability deficit: lacked specialized ${rec.category} apparatus (${alt.assetType}) despite comparable transit time.`;
      } else {
        reason = `Ranked lower in multi-objective score (${alt.matchScore} vs ${chosenCandidate.matchScore}).`;
      }

      return {
        facilityName: alt.facilityName,
        distanceKm: alt.distanceKm,
        etaMinutes: alt.etaMinutes,
        rejectionReason: reason,
      };
    });

  // If top candidate was overridden, add it to rejected list with explanation
  if (isOverride) {
    rejected.unshift({
      facilityName: rec.selectedCandidate.facilityName,
      distanceKm: rec.selectedCandidate.distanceKm,
      etaMinutes: rec.selectedCandidate.etaMinutes,
      rejectionReason: 'Operator manual override bypassed AI top recommendation in favor of selected station.',
    });
  }

  // Construct comprehensive AI reasoning narrative
  const aiReasoning = `Assigned ${chosenCandidate.assetUnitName} (${chosenCandidate.assetType}) staged from ${chosenCandidate.facilityName} (${chosenCandidate.distanceKm} km, ETA ~${chosenCandidate.etaMinutes} mins). Decision prioritized ${rec.severity} severity weighting (${severityMultiplier}x multiplier) and geodesic proximity. Asset qualification: ${chosenCandidate.notes}. Projected dispatch urgency score: ${rec.priorityScore}/100.`;

  const now = new Date();
  const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

  return {
    id: `AUDIT-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: `Today at ${timeString}`,
    incidentId: rec.incidentId,
    incidentCode: rec.incidentCode,
    incidentTitle: rec.incidentTitle,
    category: rec.category,
    severity: rec.severity,
    assignedUnit: chosenCandidate.assetUnitName,
    originFacility: chosenCandidate.facilityName,
    facilityId: chosenCandidate.facilityId,
    distanceKm: chosenCandidate.distanceKm,
    etaMinutes: chosenCandidate.etaMinutes,
    priorityScore: rec.priorityScore,
    solverStrategy,
    aiReasoning,
    rejectedAlternatives: rejected,
    metricsEvaluated: {
      severityMultiplier,
      proximityScore: chosenCandidate.matchScore,
      specialtyMatch: chosenCandidate.capabilityMatch,
      roadCondition: 'Evaluated against live sector traffic & flood closures',
    },
    operatorStatus,
  };
}

export const INITIAL_AUDIT_TRAIL: AutoDispatchAuditEntry[] = [
  {
    id: 'AUDIT-8841',
    timestamp: '12 mins ago (06:05)',
    incidentId: 'INC-922',
    incidentCode: 'INC-922d582f',
    incidentTitle: 'Multiple Heat Exhaustion Cases at Public Transit Concourse',
    category: 'Heat Stroke / Medical',
    severity: 'CRITICAL',
    assignedUnit: 'RESCUE-04 / Medic-02',
    originFacility: 'South Glenmore Regional Medical & Surge Center',
    facilityId: 'FAC-06',
    distanceKm: 1.8,
    etaMinutes: 3,
    priorityScore: 98,
    solverStrategy: 'Balanced (Severity × Proximity)',
    aiReasoning: 'Selected ALS Paramedic Squad from South Glenmore Medical Hub (1.8 km, 3 min ETA). Incident involves 3 senior citizens collapsed in 38.6°C ambient heat. CRITICAL priority assigned 4.0x multiplier. Facility provides 18 dedicated emergency trauma doctors & cooling bays, outranking general shelters lacking dedicated triage gear.',
    rejectedAlternatives: [
      {
        facilityName: 'Eau Claire Potable Water Distribution Depot',
        distanceKm: 1.4,
        etaMinutes: 4,
        rejectionReason: 'Closer by 0.4 km, but disqualified for primary medical dispatch due to having only 1 basic responder without ALS life support apparatus.',
      },
      {
        facilityName: 'Central Regional Emergency Shelter',
        distanceKm: 3.2,
        etaMinutes: 7,
        rejectionReason: 'Exceeded 5-minute survival response threshold for severe heat syncope; South Glenmore was 4 minutes faster.',
      },
    ],
    metricsEvaluated: {
      severityMultiplier: 4.0,
      proximityScore: 95,
      specialtyMatch: true,
      roadCondition: 'Downtown arterial corridor open; transit plaza access clear',
    },
    operatorStatus: 'AUTO_APPROVED',
  },
  {
    id: 'AUDIT-8835',
    timestamp: '24 mins ago (05:53)',
    incidentId: 'INC-881',
    incidentCode: 'INC-881c194a',
    incidentTitle: 'River Embankment Breached — Underpass Submerged',
    category: 'Urban Flash Flood',
    severity: 'CRITICAL',
    assignedUnit: 'HAZMAT-01 / Police Unit 14',
    originFacility: 'East Calgary Logistics Hub & Emergency Depot',
    facilityId: 'FAC-05',
    distanceKm: 2.9,
    etaMinutes: 6,
    priorityScore: 94,
    solverStrategy: 'Balanced (Severity × Proximity)',
    aiReasoning: 'High-water extraction rig with submersible dewatering pumps dispatched from East Calgary Logistics Hub. Water depth under rail bridge measured 0.9m with two submerged vehicles. Dispatched HAZMAT-01 based on capability scoring for water-fording and perimeter containment.',
    rejectedAlternatives: [
      {
        facilityName: 'Riverbed Community Pavilion',
        distanceKm: 1.1,
        etaMinutes: 18,
        rejectionReason: 'Geographically closer (1.1 km) but direct bridge access blocked by severe road submersion (+14 min detour delay via 14th St NW).',
      },
      {
        facilityName: 'Civic Cooling Center FAC-01',
        distanceKm: 3.5,
        etaMinutes: 9,
        rejectionReason: 'Lacks heavy submersible pump and rapid hydraulic towing equipment.',
      },
    ],
    metricsEvaluated: {
      severityMultiplier: 4.0,
      proximityScore: 88,
      specialtyMatch: true,
      roadCondition: 'Detour applied around Bow River Underpass; bridge barricaded',
    },
    operatorStatus: 'AUTO_APPROVED',
  },
  {
    id: 'AUDIT-8820',
    timestamp: '36 mins ago (05:41)',
    incidentId: 'INC-740',
    incidentCode: 'INC-740e8312',
    incidentTitle: 'Substation Transformer Overheat & Feeder Trip',
    category: 'Power Grid Failure',
    severity: 'ELEVATED',
    assignedUnit: 'Utility Mobile Gen Unit-2',
    originFacility: 'East Calgary Logistics Hub & Emergency Depot',
    facilityId: 'FAC-05',
    distanceKm: 1.6,
    etaMinutes: 5,
    priorityScore: 78,
    solverStrategy: 'Severity First (Critical Calls)',
    aiReasoning: '150 kVA mobile diesel standby generator unit paired to restore HVAC chillers for 4 senior residential high-rises. FAC-05 maintains active auxiliary industrial generator trailers ready for immediate roadway transit.',
    rejectedAlternatives: [
      {
        facilityName: 'Riverbed Community Pavilion (FAC-03)',
        distanceKm: 2.8,
        etaMinutes: 9,
        rejectionReason: 'Primary generator offline due to substation trip; zero auxiliary units available.',
      },
      {
        facilityName: 'West Highland Community Arena (FAC-07)',
        distanceKm: 7.2,
        etaMinutes: 16,
        rejectionReason: 'Excessive transit distance across river corridor would delay senior cooling restoration past safe temperature envelope.',
      },
    ],
    metricsEvaluated: {
      severityMultiplier: 2.5,
      proximityScore: 84,
      specialtyMatch: true,
      roadCondition: 'Industrial corridor fully open with clear trailer clearance',
    },
    operatorStatus: 'EXECUTED',
  },
  {
    id: 'AUDIT-8809',
    timestamp: '48 mins ago (05:29)',
    incidentId: 'INC-612',
    incidentCode: 'INC-612a994b',
    incidentTitle: 'Potable Water Line Pressure Loss',
    category: 'Water Main Rupture',
    severity: 'MODERATE',
    assignedUnit: 'TANKER-04 (10kL Potable Water)',
    originFacility: 'Eau Claire Potable Water Distribution Depot',
    facilityId: 'FAC-04',
    distanceKm: 0.9,
    etaMinutes: 3,
    priorityScore: 68,
    solverStrategy: 'Proximity First (Min ETA)',
    aiReasoning: 'Eau Claire Potable Depot selected due to extreme proximity (0.9 km, 3 min ETA) and high bulk water reserve (18,000 L). Successfully replenished civic cooling center FAC-01 to prevent evacuation.',
    rejectedAlternatives: [
      {
        facilityName: 'East Calgary Logistics Hub (FAC-05)',
        distanceKm: 4.8,
        etaMinutes: 11,
        rejectionReason: 'Farther away; Eau Claire Depot held sufficient capacity to cover immediate 10,000L deficit.',
      },
    ],
    metricsEvaluated: {
      severityMultiplier: 1.5,
      proximityScore: 98,
      specialtyMatch: true,
      roadCondition: 'Downtown grid green light corridor priority active',
    },
    operatorStatus: 'AUTO_APPROVED',
  },
];
