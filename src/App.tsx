import { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { CityBanner } from './components/CityBanner';
import { CommunityHubView } from './components/CommunityHubView';
import { RoutinePlannerView } from './components/RoutinePlannerView';
import { ImpactCalculatorView } from './components/ImpactCalculatorView';
import { IndoorHacksView } from './components/IndoorHacksView';
import type {
  AppSection,
  AqiTier,
  CityAirReport,
  CommunityRoutine,
  GeneratedRoutinePlan,
  HouseholdProfile,
  RoutineCategory,
} from './types';

const STORAGE_KEYS = {
  city: 'wintershield_city_v2',
  profile: 'wintershield_profile',
  adoptedIds: 'wintershield_adopted_ids',
  completedBlocks: 'wintershield_completed_blocks',
};

const DEFAULT_PROFILE: HouseholdProfile = {
  householdSize: 3,
  hasSensitiveMembers: true,
  commuteMode: 'Car (Gasoline/Diesel)',
  dailyCommuteKm: 18,
  heatingFuel: 'Natural Gas / Furnace',
  cookingSetup: 'Gas Stove',
  filtration: 'True HEPA Purifier',
};

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('hub');
  const [activeCity, setActiveCity] = useState<string>(() =>
    readStoredJson<string>(STORAGE_KEYS.city, 'Delhi')
  );
  const [cityReport, setCityReport] = useState<CityAirReport | null>(null);
  const [airLoading, setAirLoading] = useState<boolean>(true);
  const [airError, setAirError] = useState<string | null>(null);

  const [routines, setRoutines] = useState<CommunityRoutine[]>([]);
  const [routinesLoading, setRoutinesLoading] = useState<boolean>(true);
  const [adoptedIds, setAdoptedIds] = useState<string[]>(() =>
    readStoredJson<string[]>(STORAGE_KEYS.adoptedIds, [])
  );

  const [profile, setProfile] = useState<HouseholdProfile>(() =>
    readStoredJson<HouseholdProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );
  const [routinePlan, setRoutinePlan] = useState<GeneratedRoutinePlan | null>(null);
  const [planLoading, setPlanLoading] = useState<boolean>(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [completedBlockIds, setCompletedBlockIds] = useState<string[]>(() =>
    readStoredJson<string[]>(STORAGE_KEYS.completedBlocks, [])
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  }, []);

  const fetchCityAirQuality = useCallback(async (cityName: string) => {
    setAirLoading(true);
    setAirError(null);
    setActiveCity(cityName);
    try {
      localStorage.setItem(STORAGE_KEYS.city, JSON.stringify(cityName));
    } catch {
      // ignore storage errors
    }

    try {
      const res = await fetch('/api/air-quality', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: cityName }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to retrieve grounded air quality data.');
      }
      setCityReport(data.report);
    } catch (err) {
      setAirError(
        err instanceof Error ? err.message : 'Unable to retrieve city air quality right now.'
      );
    } finally {
      setAirLoading(false);
    }
  }, []);

  const fetchCommunityRoutines = useCallback(async () => {
    setRoutinesLoading(true);
    try {
      const res = await fetch('/api/community/routines');
      const data = await res.json();
      if (res.ok && Array.isArray(data.routines)) {
        setRoutines(data.routines);
      }
    } catch {
      // keep current state on transient failure
    } finally {
      setRoutinesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCommunityRoutines();
    fetchCityAirQuality(activeCity);
    // Run once on initial mount with saved/default city
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpdateProfile = (next: HouseholdProfile) => {
    setProfile(next);
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAdoptRoutine = async (routine: CommunityRoutine) => {
    if (adoptedIds.includes(routine.id)) return;
    try {
      const res = await fetch(`/api/community/adopt/${encodeURIComponent(routine.id)}`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok && data.routine) {
        setRoutines((prev) =>
          prev.map((item) => (item.id === routine.id ? data.routine : item))
        );
      }
      const nextIds = [...adoptedIds, routine.id];
      setAdoptedIds(nextIds);
      localStorage.setItem(STORAGE_KEYS.adoptedIds, JSON.stringify(nextIds));
      showToast(`Adopted "${routine.title}" into your Routine Planner.`);
    } catch {
      showToast('Could not update community adoption count.');
    }
  };

  const handleRemoveAdopted = (id: string) => {
    const nextIds = adoptedIds.filter((x) => x !== id);
    setAdoptedIds(nextIds);
    try {
      localStorage.setItem(STORAGE_KEYS.adoptedIds, JSON.stringify(nextIds));
    } catch {
      // ignore
    }
  };

  const handleCreateRoutine = async (payload: {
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
  }): Promise<boolean> => {
    try {
      const res = await fetch('/api/community/routines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.routine) {
        return false;
      }
      setRoutines((prev) => [data.routine, ...prev]);
      showToast('Your neighborhood routine is live in the Community Hub.');
      return true;
    } catch {
      return false;
    }
  };

  const handleGeneratePlan = async () => {
    if (!cityReport) return;
    setPlanLoading(true);
    setPlanError(null);
    try {
      const adoptedTitles = routines
        .filter((r) => adoptedIds.includes(r.id))
        .map((r) => r.title);

      const res = await fetch('/api/routine/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cityReport,
          profile,
          adoptedTitles,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate tailored daily routine.');
      }
      setRoutinePlan(data.plan);
      setCompletedBlockIds([]);
      localStorage.setItem(STORAGE_KEYS.completedBlocks, JSON.stringify([]));
      showToast(`Generated tailored winter routine for ${cityReport.city}.`);
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Unable to generate routine.');
    } finally {
      setPlanLoading(false);
    }
  };

  const handleToggleBlockComplete = (id: string) => {
    const next = completedBlockIds.includes(id)
      ? completedBlockIds.filter((x) => x !== id)
      : [...completedBlockIds, id];
    setCompletedBlockIds(next);
    try {
      localStorage.setItem(STORAGE_KEYS.completedBlocks, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleFocusCitySearch = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 200);
  };

  const adoptedRoutines = routines.filter((r) => adoptedIds.includes(r.id));

  return (
    <div className="min-h-screen bg-[#0B1015] text-[#EDF2F7] flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#38BDF8] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#0B1015]"
      >
        Skip to main content
      </a>

      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        activeCity={cityReport?.city ?? activeCity}
        onFocusCitySearch={handleFocusCitySearch}
      />

      <main id="main-content" className="flex-1">
        <CityBanner
          report={cityReport}
          loading={airLoading}
          error={airError}
          onSearchCity={fetchCityAirQuality}
          searchInputRef={searchInputRef}
        />

        {activeSection === 'hub' && (
          <CommunityHubView
            routines={routines}
            adoptedIds={adoptedIds}
            activeCity={cityReport?.city ?? activeCity}
            loading={routinesLoading}
            onAdoptRoutine={handleAdoptRoutine}
            onCreateRoutine={handleCreateRoutine}
            onOpenPlanner={() => setActiveSection('planner')}
          />
        )}

        {activeSection === 'planner' && (
          <RoutinePlannerView
            cityReport={cityReport}
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            plan={routinePlan}
            loading={planLoading}
            error={planError}
            onGeneratePlan={handleGeneratePlan}
            completedBlockIds={completedBlockIds}
            onToggleBlockComplete={handleToggleBlockComplete}
            adoptedRoutines={adoptedRoutines}
            onRemoveAdopted={handleRemoveAdopted}
          />
        )}

        {activeSection === 'calculator' && (
          <ImpactCalculatorView
            cityReport={cityReport}
            householdSize={profile.householdSize}
          />
        )}

        {activeSection === 'hacks' && <IndoorHacksView />}
      </main>

      <footer className="border-t border-slate-200/10 bg-[#0B1015] py-6">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 text-xs text-[#64748B] sm:px-8">
          <span>WinterShield · Community Winter Air Quality Action Hub</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveSection('hub')}
              className="hover:text-[#CBD5E1]"
            >
              Community Hub
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('planner')}
              className="hover:text-[#CBD5E1]"
            >
              Routine Planner
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('calculator')}
              className="hover:text-[#CBD5E1]"
            >
              Impact Calculator
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('hacks')}
              className="hover:text-[#CBD5E1]"
            >
              Indoor Hacks
            </button>
          </div>
        </div>
      </footer>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-[#38BDF8]/35 bg-[#121922] px-4 py-3 text-xs font-medium text-[#EDF2F7] shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
