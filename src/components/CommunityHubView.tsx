import React, { useEffect, useMemo, useState } from 'react';
import { Check, Plus, Search, Users, X } from 'lucide-react';
import type { AqiTier, CommunityRoutine, RoutineCategory } from '../types';

interface CommunityHubViewProps {
  routines: CommunityRoutine[];
  adoptedIds: string[];
  activeCity: string;
  loading: boolean;
  onAdoptRoutine: (routine: CommunityRoutine) => Promise<void>;
  onCreateRoutine: (payload: {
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
  }) => Promise<boolean>;
  onOpenPlanner: () => void;
}

const CATEGORIES: Array<'All' | RoutineCategory> = [
  'All',
  'Commute Swaps',
  'Indoor Filtration',
  'Clean Heating & Cooking',
  'School & Family',
];

export const CommunityHubView: React.FC<CommunityHubViewProps> = ({
  routines,
  adoptedIds,
  activeCity,
  loading,
  onAdoptRoutine,
  onCreateRoutine,
  onOpenPlanner,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | RoutineCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'adoptions' | 'recent'>('adoptions');
  const [adoptingId, setAdoptingId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);

  // Composer form state
  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState(activeCity || 'Delhi');
  const [category, setCategory] = useState<RoutineCategory>('Indoor Filtration');
  const [smogSuitability, setSmogSuitability] = useState<AqiTier>('Unhealthy');
  const [summary, setSummary] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [indoorHack, setIndoorHack] = useState('');
  const [sustainableSwap, setSustainableSwap] = useState('');
  const [whyItWorks, setWhyItWorks] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!composerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setComposerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [composerOpen]);

  const collectiveMetrics = useMemo(() => {
    const totalAdoptions = routines.reduce((sum, r) => sum + r.adoptions, 0);
    const combinedWeeklyCo2 = routines.reduce(
      (sum, r) => sum + r.weeklyCo2SavedKg * Math.max(1, Math.round(r.adoptions * 0.25)),
      0
    );
    const avgExposureDrop =
      routines.length > 0
        ? Math.round(routines.reduce((sum, r) => sum + r.exposureDropPct, 0) / routines.length)
        : 0;
    const citiesCount = new Set(routines.map((r) => r.city.toLowerCase())).size;

    return {
      totalAdoptions,
      combinedWeeklyCo2: Math.round(combinedWeeklyCo2),
      avgExposureDrop,
      citiesCount,
    };
  }, [routines]);

  const filteredRoutines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = routines.filter((r) => {
      if (selectedCategory !== 'All' && r.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.neighborhood.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.indoorHack.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'adoptions') {
        const aMatchesCity = a.city.toLowerCase() === activeCity.toLowerCase() ? 1 : 0;
        const bMatchesCity = b.city.toLowerCase() === activeCity.toLowerCase() ? 1 : 0;
        if (aMatchesCity !== bMatchesCity) return bMatchesCity - aMatchesCity;
        return b.adoptions - a.adoptions;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [routines, selectedCategory, searchQuery, sortBy, activeCity]);

  const handleAdopt = async (routine: CommunityRoutine) => {
    setAdoptingId(routine.id);
    try {
      await onAdoptRoutine(routine);
    } finally {
      setAdoptingId(null);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const steps = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!title.trim() || !city.trim() || !summary.trim() || steps.length === 0) {
      setFormError('Please fill in the routine title, city, summary, and at least one step.');
      return;
    }

    setSubmitting(true);
    const ok = await onCreateRoutine({
      title: title.trim(),
      authorName: authorName.trim() || 'Local Household',
      neighborhood: neighborhood.trim() || 'City Center',
      city: city.trim(),
      category,
      smogSuitability,
      summary: summary.trim(),
      steps,
      indoorHack: indoorHack.trim(),
      sustainableSwap: sustainableSwap.trim(),
      whyItWorks: whyItWorks.trim(),
      weeklyCo2SavedKg: 10.5,
      exposureDropPct: 42,
    });
    setSubmitting(false);

    if (ok) {
      setTitle('');
      setSummary('');
      setStepsText('');
      setIndoorHack('');
      setSustainableSwap('');
      setWhyItWorks('');
      setComposerOpen(false);
    } else {
      setFormError('Could not publish routine. Please check your connection and retry.');
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8">
      {/* 4-Column Collective Community KPI Strip */}
      <div className="grid grid-cols-2 gap-4 border-b border-slate-200/10 pb-7 lg:grid-cols-4 lg:gap-8">
        <div>
          <div className="text-xs font-medium text-[#94A3B8]">Shared Playbooks Active</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#EDF2F7]">
            {routines.length}
          </div>
          <div className="mt-0.5 text-xs text-[#64748B]">
            Across {collectiveMetrics.citiesCount} winter cities
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#94A3B8]">Household Adoptions</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#38BDF8]">
            {collectiveMetrics.totalAdoptions.toLocaleString()}
          </div>
          <div className="mt-0.5 text-xs text-[#64748B]">Neighbors running these steps</div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#94A3B8]">Avg Exposure Reduction</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#34D399]">
            {collectiveMetrics.avgExposureDrop}%
          </div>
          <div className="mt-0.5 text-xs text-[#64748B]">Lower indoor &amp; commute PM2.5</div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#94A3B8]">Collective Carbon Avoided</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#EDF2F7]">
            {collectiveMetrics.combinedWeeklyCo2.toLocaleString()} kg
          </div>
          <div className="mt-0.5 text-xs text-[#64748B]">Estimated weekly CO2e prevented</div>
        </div>
      </div>

      {/* Hub Toolbar: Filter Tabs, Search, Sort, Share CTA */}
      <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter community routines by category"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#121922] p-1 border border-slate-200/10"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#1E293B] text-[#EDF2F7]'
                    : 'text-[#94A3B8] hover:text-[#EDF2F7]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[210px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <label htmlFor="community-search-input" className="sr-only">
              Filter community routines by city, hack, or neighborhood
            </label>
            <input
              id="community-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter city, hack, neighborhood..."
              className="w-full rounded-lg border border-slate-200/15 bg-[#121922] py-2 pl-8 pr-3 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
            />
          </div>

          <select
            aria-label="Sort community routines"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'adoptions' | 'recent')}
            className="rounded-lg border border-slate-200/15 bg-[#121922] px-3 py-2 text-xs text-[#CBD5E1] focus:border-[#38BDF8] focus:outline-none"
          >
            <option value="adoptions">Most Adopted</option>
            <option value="recent">Newest Shared</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setCity(activeCity || 'Delhi');
              setComposerOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#38BDF8] px-4 py-2 text-xs font-semibold text-[#0B1015] transition-colors hover:bg-[#7DD3FC] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Share Routine
          </button>
        </div>
      </div>

      {/* Community Routines Grid */}
      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-xl border border-slate-200/10 bg-[#121922]"
            />
          ))}
        </div>
      ) : filteredRoutines.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200/10 bg-[#121922] p-10 text-center">
          <Users className="mx-auto h-7 w-7 text-[#64748B]" />
          <h3 className="mt-3 font-display text-lg font-semibold text-[#EDF2F7]">
            No shared routines match that filter
          </h3>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Clear your search filter or publish the first winter smog routine for your neighborhood.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="mt-4 rounded-lg border border-slate-200/15 bg-[#18222E] px-4 py-2 text-xs font-medium text-[#EDF2F7] hover:bg-[#1F2C3B]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredRoutines.map((routine) => {
            const isAdopted = adoptedIds.includes(routine.id);
            const isWorking = adoptingId === routine.id;

            return (
              <article
                key={routine.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/10 bg-[#121922] p-6 transition-colors duration-150 hover:border-slate-200/20"
              >
                <div>
                  {/* Quiet Unboxed Metadata Line (Zero-Pill Discipline) */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                    <span className="font-medium text-[#38BDF8]">{routine.city}</span>
                    <span aria-hidden="true">·</span>
                    <span>{routine.neighborhood}</span>
                    <span aria-hidden="true">·</span>
                    <span>{routine.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>For {routine.smogSuitability} Smog</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold text-[#EDF2F7] [text-wrap:balance]">
                    {routine.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                    {routine.summary}
                  </p>

                  {/* Action Checklist */}
                  <ul className="mt-4 space-y-1.5 border-t border-slate-200/10 pt-4 text-sm text-[#CBD5E1]">
                    {routine.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Indoor Hack & Impact Reasoning */}
                  <div className="mt-4 space-y-2.5 border-t border-slate-200/10 pt-4 text-xs leading-relaxed">
                    <div>
                      <span className="font-semibold text-[#34D399]">Indoor Air Hack: </span>
                      <span className="text-[#CBD5E1]">{routine.indoorHack}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#EDF2F7]">Why This Works: </span>
                      <span className="text-[#94A3B8]">{routine.whyItWorks}</span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Metrics + Action */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/10 pt-4">
                  <div className="flex items-center gap-5 text-xs">
                    <div>
                      <span className="text-[#94A3B8]">Exposure Drop </span>
                      <span className="font-mono font-semibold tabular-nums text-[#34D399]">
                        -{routine.exposureDropPct}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[#94A3B8]">CO2e Saved </span>
                      <span className="font-mono font-semibold tabular-nums text-[#EDF2F7]">
                        {routine.weeklyCo2SavedKg} kg/wk
                      </span>
                    </div>
                    <div>
                      <span className="text-[#94A3B8]">Adopted </span>
                      <span className="font-mono font-semibold tabular-nums text-[#EDF2F7]">
                        {routine.adoptions}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isAdopted ? (
                      <button
                        type="button"
                        onClick={onOpenPlanner}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#34D399]/35 bg-[#34D399]/10 px-3.5 py-2 text-xs font-semibold text-[#34D399] hover:bg-[#34D399]/20 whitespace-nowrap shrink-0"
                      >
                        <Check className="h-3.5 w-3.5" />
                        In Your Plan
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isWorking}
                        onClick={() => handleAdopt(routine)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/15 bg-[#18222E] px-3.5 py-2 text-xs font-semibold text-[#EDF2F7] transition-colors hover:border-[#38BDF8]/50 hover:text-[#38BDF8] disabled:opacity-50 whitespace-nowrap shrink-0"
                      >
                        {isWorking ? 'Adding...' : 'Adopt to My Plan'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Share Community Routine Modal */}
      {composerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-routine-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200/15 bg-[#121922] p-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200/10 pb-4">
              <div>
                <h2 id="share-routine-title" className="font-display text-xl font-semibold text-[#EDF2F7]">
                  Share a Neighborhood Routine
                </h2>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  Help local families lower emissions and stay safe during winter inversions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#18222E] hover:text-[#EDF2F7]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-5 space-y-4">
              {formError && (
                <div className="rounded-lg border border-[#F87171]/35 bg-[#F87171]/10 px-3 py-2 text-xs text-[#FCA5A5]">
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="share-title" className="block text-xs font-medium text-[#CBD5E1]">
                  Routine Title
                </label>
                <input
                  id="share-title"
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Evening Draft-Seal & Induction Dinner Routine"
                  className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="share-author" className="block text-xs font-medium text-[#CBD5E1]">
                    Your Name
                  </label>
                  <input
                    id="share-author"
                    type="text"
                    maxLength={60}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g., Samira K."
                    className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="share-neighborhood" className="block text-xs font-medium text-[#CBD5E1]">
                    Neighborhood
                  </label>
                  <input
                    id="share-neighborhood"
                    type="text"
                    maxLength={60}
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="e.g., Indiranagar"
                    className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="share-city" className="block text-xs font-medium text-[#CBD5E1]">
                    City
                  </label>
                  <input
                    id="share-city"
                    type="text"
                    required
                    maxLength={60}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="share-category" className="block text-xs font-medium text-[#CBD5E1]">
                    Category
                  </label>
                  <select
                    id="share-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as RoutineCategory)}
                    className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                  >
                    <option value="Indoor Filtration">Indoor Filtration</option>
                    <option value="Commute Swaps">Commute Swaps</option>
                    <option value="Clean Heating & Cooking">Clean Heating &amp; Cooking</option>
                    <option value="School & Family">School &amp; Family</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="share-smog-tier" className="block text-xs font-medium text-[#CBD5E1]">
                    Best for Smog Level
                  </label>
                  <select
                    id="share-smog-tier"
                    value={smogSuitability}
                    onChange={(e) => setSmogSuitability(e.target.value as AqiTier)}
                    className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                  >
                    <option value="Moderate">Moderate</option>
                    <option value="Sensitive">Sensitive</option>
                    <option value="Unhealthy">Unhealthy</option>
                    <option value="Severe">Severe</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="share-summary" className="block text-xs font-medium text-[#CBD5E1]">
                  Summary
                </label>
                <textarea
                  id="share-summary"
                  rows={2}
                  required
                  maxLength={400}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Briefly describe what this routine replaces and who it helps."
                  className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="share-steps" className="block text-xs font-medium text-[#CBD5E1]">
                  Actionable Steps (one per line)
                </label>
                <textarea
                  id="share-steps"
                  rows={3}
                  required
                  value={stepsText}
                  onChange={(e) => setStepsText(e.target.value)}
                  placeholder={"Seal entryway door sweep before 5 PM\nRun kitchen hood on high while cooking\nRun HEPA purifier on sleep mode overnight"}
                  className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="share-indoor-hack" className="block text-xs font-medium text-[#CBD5E1]">
                  Indoor Air Hack (optional)
                </label>
                <input
                  id="share-indoor-hack"
                  type="text"
                  maxLength={300}
                  value={indoorHack}
                  onChange={(e) => setIndoorHack(e.target.value)}
                  placeholder="e.g., Damp-mop entryway floors instead of dry sweeping"
                  className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="share-why" className="block text-xs font-medium text-[#CBD5E1]">
                  Direct Impact Explanation (optional)
                </label>
                <input
                  id="share-why"
                  type="text"
                  maxLength={400}
                  value={whyItWorks}
                  onChange={(e) => setWhyItWorks(e.target.value)}
                  placeholder="e.g., Stops indoor NO2 spikes and keeps bedroom PM2.5 below 15 ug/m3"
                  className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200/10 pt-4">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="rounded-lg border border-slate-200/15 px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:bg-[#18222E]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-[#38BDF8] px-4 py-2 text-xs font-semibold text-[#0B1015] hover:bg-[#7DD3FC] disabled:opacity-50"
                >
                  {submitting ? 'Publishing...' : 'Publish Routine'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
