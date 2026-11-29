export type AqiTier = 'Good' | 'Moderate' | 'Sensitive' | 'Unhealthy' | 'Severe';

export type AppSection = 'hub' | 'planner' | 'calculator' | 'hacks';

export interface GroundingSource {
  title: string;
  url: string;
}

export interface DailyAqiPoint {
  dayLabel: string;
  aqi: number;
  pm25UgM3: number;
}

export interface CityAirReport {
  city: string;
  countryOrRegion: string;
  aqi: number;
  aqiTier: AqiTier;
  pm25UgM3: number;
  pm10UgM3?: number;
  no2UgM3?: number;
  primaryPollutant: string;
  inversionStatus: string;
  summary: string;
  healthAdvisory: string;
  bestVentilationWindow: string;
  fetchedAt: string;
  dataSourceLabel?: string;
  groundingSources: GroundingSource[];
  history7d: DailyAqiPoint[];
}

export type CommuteMode = 'Car (Gasoline/Diesel)' | 'Hybrid / EV' | 'Public Transit' | 'Walk / Cycle';
export type HeatingFuel = 'Natural Gas / Furnace' | 'Wood / Solid Fuel' | 'Electric Heat Pump' | 'District Heating';
export type CookingSetup = 'Gas Stove' | 'Induction / Electric' | 'Mixed';
export type FiltrationType = 'True HEPA Purifier' | 'DIY Corsi-Rosenthal Box' | 'None Yet';

export interface HouseholdProfile {
  householdSize: number;
  hasSensitiveMembers: boolean;
  commuteMode: CommuteMode;
  dailyCommuteKm: number;
  heatingFuel: HeatingFuel;
  cookingSetup: CookingSetup;
  filtration: FiltrationType;
}

export interface DailyRoutineBlock {
  id: string;
  timeWindow: string;
  phaseTitle: string;
  lowEmissionAction: string;
  indoorAirHack: string;
  sustainableAlternative: string;
  whyItMatters: string;
  pm25ExposureReductionPct: number;
  co2SavedKg: number;
}

export interface GeneratedRoutinePlan {
  city: string;
  generatedAt: string;
  overview: string;
  blocks: DailyRoutineBlock[];
  totalDailyCo2SavedKg: number;
  totalExposureReductionPct: number;
}

export type RoutineCategory =
  | 'Commute Swaps'
  | 'Indoor Filtration'
  | 'Clean Heating & Cooking'
  | 'School & Family';

export interface CommunityRoutine {
  id: string;
  title: string;
  authorName: string;
  neighborhood: string;
  city: string;
  category: RoutineCategory;
  smogSuitability: AqiTier;
  summary: string;
  steps: string[];
  indoorHack: string;
  sustainableSwap: string;
  whyItWorks: string;
  weeklyCo2SavedKg: number;
  exposureDropPct: number;
  adoptions: number;
  createdAt: string;
}

export interface ImpactCalculatorInput {
  carTripsReplacedPerWeek: number;
  avgTripDistanceKm: number;
  idleMinutesEliminatedPerDay: number;
  useInductionAndExhaust: boolean;
  sealDraftsAndFilterHours: number;
  shiftOutdoorExerciseToMidday: boolean;
  householdSize: number;
}

export interface ImpactBreakdownItem {
  id: string;
  label: string;
  category: string;
  co2SavedKgWeek: number;
  pm25EmittedAvoidedGWeek: number;
  inhaledExposureDropPct: number;
  explanation: string;
}

export interface ImpactSummary {
  weeklyCo2SavedKg: number;
  seasonCo2SavedKg: number;
  weeklyPm25EmittedAvoidedG: number;
  weeklyNoxAvoidedG: number;
  indoorExposureDropPct: number;
  cleanAirHoursGainedPerWeek: number;
  breakdown: ImpactBreakdownItem[];
}
