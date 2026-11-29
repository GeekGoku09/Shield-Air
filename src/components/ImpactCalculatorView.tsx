import React, { useMemo, useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import type { CityAirReport, ImpactCalculatorInput } from '../types';
import { calculateDirectImpact } from '../data/impactModel';

interface ImpactCalculatorViewProps {
  cityReport: CityAirReport | null;
  householdSize: number;
}

interface ImpactAiExplanation {
  headline: string;
  healthMechanism: string;
  communityRipple: string;
  nextBestStep: string;
}

export const ImpactCalculatorView: React.FC<ImpactCalculatorViewProps> = ({
  cityReport,
  householdSize,
}) => {
  const [input, setInput] = useState<ImpactCalculatorInput>({
    carTripsReplacedPerWeek: 6,
    avgTripDistanceKm: 5,
    idleMinutesEliminatedPerDay: 8,
    useInductionAndExhaust: true,
    sealDraftsAndFilterHours: 12,
    shiftOutdoorExerciseToMidday: true,
    householdSize,
  });

  const [aiExplanation, setAiExplanation] = useState<ImpactAiExplanation | null>(null);
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [explainError, setExplainError] = useState<string | null>(null);

  const syncedInput = useMemo(
    () => ({ ...input, householdSize }),
    [input, householdSize]
  );

  const summary = useMemo(() => calculateDirectImpact(syncedInput), [syncedInput]);

  const handleExplainImpact = async () => {
    setLoadingExplain(true);
    setExplainError(null);
    try {
      const res = await fetch('/api/impact/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cityReport,
          summary,
          input: syncedInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate impact explanation.');
      }
      setAiExplanation(data.explanation);
    } catch (err) {
      setExplainError(err instanceof Error ? err.message : 'Unable to reach AI explainer.');
    } finally {
      setLoadingExplain(false);
    }
  };

  const baselineOutdoorPm = cityReport?.pm25UgM3 ?? 85;
  const estimatedIndoorBaseline = Math.round(baselineOutdoorPm * 0.72);
  const estimatedIndoorProtected = Math.max(
    5,
    Math.round(estimatedIndoorBaseline * (1 - summary.indoorExposureDropPct / 100))
  );

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8">
      <div className="border-b border-slate-200/10 pb-5">
        <h2 className="font-display text-2xl font-semibold text-[#EDF2F7]">
          Direct Impact &amp; Emission Calculator
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-[#94A3B8]">
          Adjust your weekly commute, heating/cooking, and indoor air choices to see exact fine particulate exposure avoided, emissions prevented, and why each change protects your household.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Interactive Choice Controls */}
        <div className="space-y-5 rounded-xl border border-slate-200/10 bg-[#121922] p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="trips-slider" className="font-medium text-[#EDF2F7]">
                Short car trips replaced per week
              </label>
              <span className="font-mono font-semibold tabular-nums text-[#38BDF8]">
                {input.carTripsReplacedPerWeek} trips
              </span>
            </div>
            <input
              id="trips-slider"
              type="range"
              min={0}
              max={20}
              value={input.carTripsReplacedPerWeek}
              aria-valuetext={`${input.carTripsReplacedPerWeek} car trips replaced per week`}
              onChange={(e) =>
                setInput({ ...input, carTripsReplacedPerWeek: Number(e.target.value) })
              }
              className="mt-2 w-full accent-[#38BDF8]"
            />
            <div className="mt-1 flex justify-between text-[11px] text-[#64748B]">
              <span>0 trips</span>
              <span>20 trips/week</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="dist-slider" className="font-medium text-[#EDF2F7]">
                Average trip distance
              </label>
              <span className="font-mono font-semibold tabular-nums text-[#38BDF8]">
                {input.avgTripDistanceKm} km
              </span>
            </div>
            <input
              id="dist-slider"
              type="range"
              min={1}
              max={15}
              value={input.avgTripDistanceKm}
              aria-valuetext={`${input.avgTripDistanceKm} kilometers`}
              onChange={(e) =>
                setInput({ ...input, avgTripDistanceKm: Number(e.target.value) })
              }
              className="mt-2 w-full accent-[#38BDF8]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="idle-slider" className="font-medium text-[#EDF2F7]">
                Morning / pickup idling eliminated
              </label>
              <span className="font-mono font-semibold tabular-nums text-[#38BDF8]">
                {input.idleMinutesEliminatedPerDay} min/day
              </span>
            </div>
            <input
              id="idle-slider"
              type="range"
              min={0}
              max={25}
              value={input.idleMinutesEliminatedPerDay}
              aria-valuetext={`${input.idleMinutesEliminatedPerDay} minutes per day`}
              onChange={(e) =>
                setInput({ ...input, idleMinutesEliminatedPerDay: Number(e.target.value) })
              }
              className="mt-2 w-full accent-[#38BDF8]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="filter-slider" className="font-medium text-[#EDF2F7]">
                Draft-sealed indoor HEPA / CR-box filtration
              </label>
              <span className="font-mono font-semibold tabular-nums text-[#34D399]">
                {input.sealDraftsAndFilterHours} hrs/day
              </span>
            </div>
            <input
              id="filter-slider"
              type="range"
              min={0}
              max={24}
              value={input.sealDraftsAndFilterHours}
              aria-valuetext={`${input.sealDraftsAndFilterHours} hours per day`}
              onChange={(e) =>
                setInput({ ...input, sealDraftsAndFilterHours: Number(e.target.value) })
              }
              className="mt-2 w-full accent-[#34D399]"
            />
          </div>

          <div className="space-y-3 border-t border-slate-200/10 pt-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={input.useInductionAndExhaust}
                onChange={(e) =>
                  setInput({ ...input, useInductionAndExhaust: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-200/20 bg-[#0B1015] text-[#38BDF8]"
              />
              <span className="text-xs leading-relaxed text-[#CBD5E1]">
                <strong className="block text-[#EDF2F7]">
                  Induction / electric cooking + vented exhaust hood
                </strong>
                Avoids indoor NO2 and cooking aerosols during sealed winter evenings.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={input.shiftOutdoorExerciseToMidday}
                onChange={(e) =>
                  setInput({ ...input, shiftOutdoorExerciseToMidday: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-200/20 bg-[#0B1015] text-[#38BDF8]"
              />
              <span className="text-xs leading-relaxed text-[#CBD5E1]">
                <strong className="block text-[#EDF2F7]">
                  Time errands &amp; airing to midday inversion break
                </strong>
                Avoids peak morning and post-sunset ground-level smog buildup.
              </span>
            </label>
          </div>
        </div>

        {/* Right Column: Live Tabular Results, Visual Exposure Comparison, AI Explanation */}
        <div className="space-y-6 lg:col-span-7">
          {/* 4-Metric Results Grid */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200/10 bg-[#121922] p-4">
              <div className="text-xs text-[#94A3B8]">Indoor PM2.5 Cut</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#34D399]">
                -{summary.indoorExposureDropPct}%
              </div>
              <div className="mt-1 text-[11px] text-[#64748B]">Lung dose reduction</div>
            </div>
            <div className="rounded-xl border border-slate-200/10 bg-[#121922] p-4">
              <div className="text-xs text-[#94A3B8]">Weekly CO2e Saved</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#38BDF8]">
                {summary.weeklyCo2SavedKg} kg
              </div>
              <div className="mt-1 font-mono text-[11px] tabular-nums text-[#64748B]">
                {summary.seasonCo2SavedKg} kg / winter
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/10 bg-[#121922] p-4">
              <div className="text-xs text-[#94A3B8]">PM2.5 Not Emitted</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#EDF2F7]">
                {summary.weeklyPm25EmittedAvoidedG} g
              </div>
              <div className="mt-1 text-[11px] text-[#64748B]">Direct tailpipe/stove</div>
            </div>
            <div className="rounded-xl border border-slate-200/10 bg-[#121922] p-4">
              <div className="text-xs text-[#94A3B8]">NOx Prevented</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#EDF2F7]">
                {summary.weeklyNoxAvoidedG} g
              </div>
              <div className="mt-1 font-mono text-[11px] tabular-nums text-[#64748B]">
                {summary.cleanAirHoursGainedPerWeek} clean hrs/wk
              </div>
            </div>
          </div>

          {/* Visual Exposure Bar Comparison */}
          <div className="rounded-xl border border-slate-200/10 bg-[#121922] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[#EDF2F7]">
                Estimated Indoor PM2.5 Concentration ({cityReport?.city ?? 'Urban Winter'})
              </h3>
              <span className="font-mono text-xs tabular-nums text-[#94A3B8]">
                Outdoor baseline: {baselineOutdoorPm} ug/m3
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#94A3B8]">Without indoor sealing &amp; habit shifts</span>
                  <span className="font-mono tabular-nums text-[#F97316]">
                    ~{estimatedIndoorBaseline} ug/m3
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#0B1015]">
                  <div
                    className="h-full rounded-full bg-[#F97316] transition-all duration-200"
                    style={{ width: `${Math.min(100, (estimatedIndoorBaseline / Math.max(100, baselineOutdoorPm)) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#EDF2F7] font-medium">With your active choices</span>
                  <span className="font-mono font-semibold tabular-nums text-[#34D399]">
                    ~{estimatedIndoorProtected} ug/m3
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#0B1015]">
                  <div
                    className="h-full rounded-full bg-[#34D399] transition-all duration-200"
                    style={{ width: `${Math.min(100, (estimatedIndoorProtected / Math.max(100, baselineOutdoorPm)) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Mechanism Breakdown Table */}
          <div className="rounded-xl border border-slate-200/10 bg-[#121922] overflow-hidden">
            <div className="border-b border-slate-200/10 px-5 py-3.5">
              <h3 className="font-display text-base font-semibold text-[#EDF2F7]">
                Choice-by-Choice Impact Breakdown
              </h3>
            </div>
            <div className="divide-y divide-slate-200/10">
              {summary.breakdown.map((item) => (
                <div key={item.id} className="px-5 py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[#EDF2F7]">{item.label}</span>
                    <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
                      <span className="text-[#34D399]">-{item.inhaledExposureDropPct}% exp</span>
                      <span className="text-[#38BDF8]">{item.co2SavedKgWeek} kg CO2e</span>
                    </div>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                    {item.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* AI Contextual Impact Explainer */}
          <div className="rounded-xl border border-slate-200/10 bg-[#121922] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-semibold text-[#EDF2F7]">
                  Explain My Choices in Local Context
                </h3>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  See how your exact mix reduces respiratory strain and scales if neighbors join in.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExplainImpact}
                disabled={loadingExplain}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#38BDF8] px-4 py-2 text-xs font-semibold text-[#0B1015] hover:bg-[#7DD3FC] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {loadingExplain ? 'Analyzing Impact...' : 'Explain My Direct Impact'}
              </button>
            </div>

            {explainError && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#F87171]/35 bg-[#0B1015] px-4 py-3 text-xs text-[#FCA5A5]">
                <span>{explainError}</span>
                <button
                  type="button"
                  onClick={handleExplainImpact}
                  className="inline-flex items-center gap-1 text-[#EDF2F7] hover:underline"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </button>
              </div>
            )}

            {aiExplanation && (
              <div className="mt-4 space-y-3 border-t border-slate-200/10 pt-4 text-sm">
                <p className="font-semibold text-[#34D399]">{aiExplanation.headline}</p>
                <p className="text-xs leading-relaxed text-[#CBD5E1]">
                  <strong className="text-[#EDF2F7]">Health Mechanism: </strong>
                  {aiExplanation.healthMechanism}
                </p>
                <p className="text-xs leading-relaxed text-[#CBD5E1]">
                  <strong className="text-[#EDF2F7]">If 100 Neighbors Join: </strong>
                  {aiExplanation.communityRipple}
                </p>
                <p className="text-xs leading-relaxed text-[#94A3B8]">
                  <strong className="text-[#38BDF8]">Highest-Leverage Next Step: </strong>
                  {aiExplanation.nextBestStep}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
