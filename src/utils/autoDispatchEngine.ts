import { Facility, Incident, SectorData, AutoDispatchCandidate, AutoDispatchRecommendation } from '../types';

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
