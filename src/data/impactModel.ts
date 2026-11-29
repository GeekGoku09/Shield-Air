import type { ImpactBreakdownItem, ImpactCalculatorInput, ImpactSummary } from '../types';

/**
 * Deterministic emission & exposure model aligned with US EPA light-duty
 * cold-start factors, residential gas combustion NO2/PM2.5 studies, and
 * MERV-13 / HEPA clean-air delivery rates (ACH 4-5).
 */
export function calculateDirectImpact(input: ImpactCalculatorInput): ImpactSummary {
  const breakdown: ImpactBreakdownItem[] = [];

  // 1. Cold-start short trip replacements (average passenger vehicle ~0.23 kg CO2/km + cold start penalty)
  const kmReplacedWeek = input.carTripsReplacedPerWeek * input.avgTripDistanceKm;
  const tripCo2 = Number((kmReplacedWeek * 0.245).toFixed(1));
  // Cold start + brake/tire wear ~ 0.085 g PM2.5 per km in dense winter traffic
  const tripPm25 = Number((kmReplacedWeek * 0.085).toFixed(2));
  const tripNox = Number((kmReplacedWeek * 0.38).toFixed(1));
  const tripExposureDrop = Math.min(18, Math.round(input.carTripsReplacedPerWeek * 1.4));

  breakdown.push({
    id: 'commute-swaps',
    label: 'Cold-start car trips shifted to transit, walk, or e-bike',
    category: 'Mobility',
    co2SavedKgWeek: tripCo2,
    pm25EmittedAvoidedGWeek: tripPm25,
    inhaledExposureDropPct: tripExposureDrop,
    explanation:
      kmReplacedWeek > 0
        ? `Replacing ${kmReplacedWeek} km/week avoids cold catalytic-converter starts when tailpipe PM2.5 and NOx spike 2–4x.`
        : 'Enable trip swaps to calculate avoided cold-start tailpipe and brake-dust particulates.',
  });

  // 2. Engine idling elimination (~0.042 kg CO2/min, ~0.015 g PM2.5/min, ~0.16 g NOx/min)
  const weeklyIdleMin = input.idleMinutesEliminatedPerDay * 7;
  const idleCo2 = Number((weeklyIdleMin * 0.042).toFixed(1));
  const idlePm25 = Number((weeklyIdleMin * 0.015).toFixed(2));
  const idleNox = Number((weeklyIdleMin * 0.16).toFixed(1));
  const idleExposureDrop = Math.min(12, Math.round(input.idleMinutesEliminatedPerDay * 0.6));

  breakdown.push({
    id: 'zero-idling',
    label: 'Morning & school-zone engine idling eliminated',
    category: 'Mobility',
    co2SavedKgWeek: idleCo2,
    pm25EmittedAvoidedGWeek: idlePm25,
    inhaledExposureDropPct: idleExposureDrop,
    explanation:
      weeklyIdleMin > 0
        ? `Cutting ${input.idleMinutesEliminatedPerDay} min/day stops concentrated exhaust plumes right around driveways and school entrances.`
        : 'Eliminating warm-up idling protects children and pedestrians breathing street-level air.',
  });

  // 3. Induction / electric cooking + range hood exhaust
  const cookCo2 = input.useInductionAndExhaust ? 4.4 : 0;
  const cookPm25 = input.useInductionAndExhaust ? 1.85 : 0;
  const cookNox = input.useInductionAndExhaust ? 14.2 : 0;
  const cookExposureDrop = input.useInductionAndExhaust ? 16 : 0;

  breakdown.push({
    id: 'clean-cooking',
    label: 'Electric / induction cooking + vented range hood',
    category: 'Indoor Source Control',
    co2SavedKgWeek: cookCo2,
    pm25EmittedAvoidedGWeek: cookPm25,
    inhaledExposureDropPct: cookExposureDrop,
    explanation: input.useInductionAndExhaust
      ? 'Removes open-flame NO2 bursts and captures cooking aerosols at the stove before they linger indoors all evening.'
      : 'Unvented gas cooking can push indoor NO2 and ultrafine particles above outdoor smog thresholds.',
  });

  // 4. Draft sealing + HEPA / DIY Corsi-Rosenthal filtration
  const filterHoursWeek = input.sealDraftsAndFilterHours * 7;
  // Clean-air filtration primarily cuts indoor inhaled PM2.5 dose dramatically
  const filterExposureDrop = Math.min(44, Math.round(input.sealDraftsAndFilterHours * 2.4));

  breakdown.push({
    id: 'indoor-filtration',
    label: 'Sealed windows + HEPA / MERV-13 clean-air sanctuary',
    category: 'Indoor Filtration',
    co2SavedKgWeek: 0,
    pm25EmittedAvoidedGWeek: 0,
    inhaledExposureDropPct: filterExposureDrop,
    explanation:
      input.sealDraftsAndFilterHours > 0
        ? `Running mechanical filtration ${input.sealDraftsAndFilterHours} hrs/day maintains 4–5 air changes per hour, cutting indoor PM2.5 inhalation by ~${filterExposureDrop}%.`
        : 'Continuous bedroom and living-room filtration is the single fastest lever to lower lung particulate load.',
  });

  // 5. Timing outdoor movement to midday inversion break
  const timingExposureDrop = input.shiftOutdoorExerciseToMidday ? 11 : 0;
  breakdown.push({
    id: 'ventilation-timing',
    label: 'Outdoor activity & airing timed to midday dispersion',
    category: 'Exposure Timing',
    co2SavedKgWeek: 0,
    pm25EmittedAvoidedGWeek: 0,
    inhaledExposureDropPct: timingExposureDrop,
    explanation: input.shiftOutdoorExerciseToMidday
      ? 'Avoiding morning and post-sunset temperature inversions dodges peak hourly PM2.5 buildup by up to 40%.'
      : 'Shifting errands and ventilation to early afternoon avoids trapped morning and evening smog layers.',
  });

  const weeklyCo2SavedKg = Number(
    breakdown.reduce((acc, item) => acc + item.co2SavedKgWeek, 0).toFixed(1)
  );
  const seasonCo2SavedKg = Number((weeklyCo2SavedKg * 12).toFixed(0));
  const weeklyPm25EmittedAvoidedG = Number(
    breakdown.reduce((acc, item) => acc + item.pm25EmittedAvoidedGWeek, 0).toFixed(2)
  );
  const weeklyNoxAvoidedG = Number((tripNox + idleNox + cookNox).toFixed(1));

  // Diminishing-returns combination for total indoor/personal PM2.5 exposure reduction
  const combinedSurvival = breakdown.reduce(
    (acc, item) => acc * (1 - item.inhaledExposureDropPct / 100),
    1
  );
  const indoorExposureDropPct = Math.min(88, Math.round((1 - combinedSurvival) * 100));

  const cleanAirHoursGainedPerWeek = Math.round(
    filterHoursWeek * 0.85 +
      (input.useInductionAndExhaust ? 14 : 0) +
      (input.shiftOutdoorExerciseToMidday ? 7 : 0)
  );

  return {
    weeklyCo2SavedKg,
    seasonCo2SavedKg,
    weeklyPm25EmittedAvoidedG,
    weeklyNoxAvoidedG,
    indoorExposureDropPct,
    cleanAirHoursGainedPerWeek,
    breakdown,
  };
}

export const GENERATED_IMAGES = {
  heroSkyline: '/src/assets/images/winter_city_smog_hero_1795959858067.jpg',
  indoorSanctuary: '/src/assets/images/indoor_clean_air_sanctuary_1795959858175.jpg',
  diyBoxFilter: '/src/assets/images/diy_box_filter_guide_1795959858557.jpg',
} as const;
