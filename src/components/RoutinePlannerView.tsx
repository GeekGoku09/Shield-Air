import React, { useState } from 'react';
import { CheckCircle2, Circle, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import type {
  CityAirReport,
  CommuteMode,
  CommunityRoutine,
  CookingSetup,
  FiltrationType,
  GeneratedRoutinePlan,
  HeatingFuel,
  HouseholdProfile,
} from '../types';

interface RoutinePlannerViewProps {
  cityReport: CityAirReport | null;
  profile: HouseholdProfile;
  onUpdateProfile: (next: HouseholdProfile) => void;
  plan: GeneratedRoutinePlan | null;
  loading: boolean;
  error: string | null;
  onGeneratePlan: () => void;
  completedBlockIds: string[];
  onToggleBlockComplete: (id: string) => void;
  adoptedRoutines: CommunityRoutine[];
  onRemoveAdopted: (id: string) => void;
}

export const RoutinePlannerView: React.FC<RoutinePlannerViewProps> = ({
  cityReport,
  profile,
  onUpdateProfile,
  plan,
  loading,
  error,
  onGeneratePlan,
  completedBlockIds,
  onToggleBlockComplete,
  adoptedRoutines,
  onRemoveAdopted,
}) => {
  const [showAdoptedOnly, setShowAdoptedOnly] = useState(false);

  const completedCount = plan
    ? plan.blocks.filter((b) => completedBlockIds.includes(b.id)).length
    : 0;

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Household Lifestyle Configuration + Adopted Community Routines */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-slate-200/10 bg-[#121922] p-5">
            <h2 className="font-display text-lg font-semibold text-[#EDF2F7]">
              Household Lifestyle Profile
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
              Tailor low-emission daily actions and indoor air hacks to your home setup in{' '}
              <span className="text-[#EDF2F7] font-medium">
                {cityReport ? cityReport.city : 'your city'}
              </span>
              .
            </p>

            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="household-size" className="block text-xs font-medium text-[#CBD5E1]">
                    Household Size
                  </label>
                  <input
                    id="household-size"
                    type="number"
                    min={1}
                    max={12}
                    value={profile.householdSize}
                    onChange={(e) =>
                      onUpdateProfile({
                        ...profile,
                        householdSize: Math.max(1, Math.min(12, Number(e.target.value) || 1)),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 font-mono text-sm tabular-nums text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="commute-km" className="block text-xs font-medium text-[#CBD5E1]">
                    Daily Commute (km)
                  </label>
                  <input
                    id="commute-km"
                    type="number"
                    min={0}
                    max={150}
                    value={profile.dailyCommuteKm}
                    onChange={(e) =>
                      onUpdateProfile({
                        ...profile,
                        dailyCommuteKm: Math.max(0, Math.min(150, Number(e.target.value) || 0)),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 font-mono text-sm tabular-nums text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="commute-mode" className="block text-xs font-medium text-[#CBD5E1]">
                  Primary Commute Mode
                </label>
                <select
                  id="commute-mode"
                  value={profile.commuteMode}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, commuteMode: e.target.value as CommuteMode })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                >
                  <option value="Car (Gasoline/Diesel)">Car (Gasoline/Diesel)</option>
                  <option value="Hybrid / EV">Hybrid / EV</option>
                  <option value="Public Transit">Public Transit</option>
                  <option value="Walk / Cycle">Walk / Cycle</option>
                </select>
              </div>

              <div>
                <label htmlFor="heating-fuel" className="block text-xs font-medium text-[#CBD5E1]">
                  Home Heating Source
                </label>
                <select
                  id="heating-fuel"
                  value={profile.heatingFuel}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, heatingFuel: e.target.value as HeatingFuel })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                >
                  <option value="Natural Gas / Furnace">Natural Gas / Furnace</option>
                  <option value="Wood / Solid Fuel">Wood / Solid Fuel</option>
                  <option value="Electric Heat Pump">Electric Heat Pump</option>
                  <option value="District Heating">District Heating</option>
                </select>
              </div>

              <div>
                <label htmlFor="cooking-setup" className="block text-xs font-medium text-[#CBD5E1]">
                  Cooking Setup
                </label>
                <select
                  id="cooking-setup"
                  value={profile.cookingSetup}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, cookingSetup: e.target.value as CookingSetup })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                >
                  <option value="Gas Stove">Gas Stove</option>
                  <option value="Induction / Electric">Induction / Electric</option>
                  <option value="Mixed">Mixed</option>
                </select>
              </div>

              <div>
                <label htmlFor="filtration-type" className="block text-xs font-medium text-[#CBD5E1]">
                  Indoor Filtration
                </label>
                <select
                  id="filtration-type"
                  value={profile.filtration}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, filtration: e.target.value as FiltrationType })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 text-sm text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                >
                  <option value="True HEPA Purifier">True HEPA Purifier</option>
                  <option value="DIY Corsi-Rosenthal Box">DIY Corsi-Rosenthal Box</option>
                  <option value="None Yet">None Yet</option>
                </select>
              </div>

              <label className="flex items-start gap-2.5 pt-1 text-xs text-[#CBD5E1] cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.hasSensitiveMembers}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, hasSensitiveMembers: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded border-slate-200/20 bg-[#0B1015] text-[#38BDF8] focus:ring-[#38BDF8]"
                />
                <span>
                  Includes young children, older adults, or asthma/respiratory sensitivities
                </span>
              </label>

              <button
                type="button"
                onClick={onGeneratePlan}
                disabled={loading || !cityReport}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#38BDF8] px-4 py-2.5 text-xs font-semibold text-[#0B1015] transition-colors hover:bg-[#7DD3FC] disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {loading ? 'Tailoring Daily Routine...' : 'Generate Tailored Plan'}
              </button>
            </div>
          </div>

          {/* Adopted Community Routines */}
          <div className="rounded-xl border border-slate-200/10 bg-[#121922] p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[#EDF2F7]">
                Adopted Community Routines
              </h3>
              <span className="font-mono text-xs tabular-nums text-[#94A3B8]">
                {adoptedRoutines.length}
              </span>
            </div>

            {adoptedRoutines.length === 0 ? (
              <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                Adopt any playbook from the Community Hub to fold neighbor-tested steps into your daily routine.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-200/10">
                {adoptedRoutines.map((r) => (
                  <li key={r.id} className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-0">
                    <div>
                      <div className="text-xs font-medium text-[#EDF2F7]">{r.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#94A3B8]">
                        {r.city} · -{r.exposureDropPct}% exposure
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveAdopted(r.id)}
                      aria-label={`Remove ${r.title}`}
                      className="rounded p-1 text-[#64748B] hover:bg-[#18222E] hover:text-[#F87171]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        {/* Right Column: Tailored Morning-to-Night Schedule */}
        <section className="lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/10 pb-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#EDF2F7]">
                Tailored Daily Routine
              </h2>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Low-emission actions, indoor air hacks, and direct impact reasoning synchronized to local smog timing.
              </p>
            </div>

            {adoptedRoutines.length > 0 && (
              <div className="flex items-center gap-1 rounded-lg bg-[#121922] p-1 border border-slate-200/10">
                <button
                  type="button"
                  onClick={() => setShowAdoptedOnly(false)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    !showAdoptedOnly ? 'bg-[#1E293B] text-[#EDF2F7]' : 'text-[#94A3B8]'
                  }`}
                >
                  Full Daily Schedule
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdoptedOnly(true)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    showAdoptedOnly ? 'bg-[#1E293B] text-[#EDF2F7]' : 'text-[#94A3B8]'
                  }`}
                >
                  Adopted Steps ({adoptedRoutines.length})
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-[#F87171]/35 bg-[#121922] p-4">
              <p className="text-sm text-[#FCA5A5]">{error}</p>
              <button
                type="button"
                onClick={onGeneratePlan}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/15 bg-[#18222E] px-3 py-1.5 text-xs font-medium text-[#EDF2F7] whitespace-nowrap shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}

          {showAdoptedOnly ? (
            <div className="mt-5 space-y-4">
              {adoptedRoutines.map((routine) => (
                <div
                  key={routine.id}
                  className="rounded-xl border border-slate-200/10 bg-[#121922] p-5"
                >
                  <div className="text-xs text-[#94A3B8]">
                    {routine.city} · {routine.neighborhood} · {routine.category}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#EDF2F7]">
                    {routine.title}
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#CBD5E1]">
                    {routine.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs text-[#38BDF8] tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 border-t border-slate-200/10 pt-3 text-xs text-[#94A3B8]">
                    <span className="font-semibold text-[#34D399]">Indoor Hack: </span>
                    {routine.indoorHack}
                  </div>
                </div>
              ))}
            </div>
          ) : loading ? (
            <div className="mt-5 space-y-4">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-44 animate-pulse rounded-xl border border-slate-200/10 bg-[#121922]"
                />
              ))}
            </div>
          ) : !plan ? (
            <div className="mt-6 rounded-xl border border-slate-200/10 bg-[#121922] p-8 text-center">
              <h3 className="font-display text-lg font-semibold text-[#EDF2F7]">
                Ready to build your {cityReport?.city ?? 'local'} winter routine
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#94A3B8]">
                Adjust your commute, heating, and filtration setup on the left, then generate a morning-to-night schedule tailored to today&apos;s air quality.
              </p>
              <button
                type="button"
                disabled={!cityReport}
                onClick={onGeneratePlan}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#38BDF8] px-5 py-2.5 text-xs font-semibold text-[#0B1015] hover:bg-[#7DD3FC] disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Generate Tailored Plan
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {/* Plan Summary Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/10 bg-[#121922] px-5 py-4">
                <p className="max-w-xl text-sm text-[#CBD5E1]">{plan.overview}</p>
                <div className="flex items-center gap-6 text-xs">
                  <div>
                    <div className="text-[#94A3B8]">Completed</div>
                    <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-[#EDF2F7]">
                      {completedCount}/{plan.blocks.length}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#94A3B8]">Daily CO2e Saved</div>
                    <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-[#38BDF8]">
                      {plan.totalDailyCo2SavedKg} kg
                    </div>
                  </div>
                  <div>
                    <div className="text-[#94A3B8]">Exposure Cut</div>
                    <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-[#34D399]">
                      -{plan.totalExposureReductionPct}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Chronological Routine Blocks */}
              {plan.blocks.map((block) => {
                const isDone = completedBlockIds.includes(block.id);
                return (
                  <article
                    key={block.id}
                    className={`rounded-xl border bg-[#121922] p-5 transition-colors duration-150 ${
                      isDone ? 'border-[#34D399]/35 opacity-85' : 'border-slate-200/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                          <span className="font-mono tabular-nums text-[#38BDF8]">
                            {block.timeWindow}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            -{block.pm25ExposureReductionPct}% PM2.5 exposure
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {block.co2SavedKg} kg CO2e saved
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-lg font-semibold text-[#EDF2F7]">
                          {block.phaseTitle}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleBlockComplete(block.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isDone
                            ? 'border-[#34D399]/40 bg-[#34D399]/10 text-[#34D399]'
                            : 'border-slate-200/15 bg-[#18222E] text-[#CBD5E1] hover:text-[#EDF2F7]'
                        }`}
                      >
                        {isDone ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Completed
                          </>
                        ) : (
                          <>
                            <Circle className="h-3.5 w-3.5" />
                            Mark Done
                          </>
                        )}
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-200/10 pt-4 md:grid-cols-3">
                      <div>
                        <div className="text-xs font-semibold text-[#EDF2F7]">
                          Low-Emission Routine
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                          {block.lowEmissionAction}
                        </p>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-[#34D399]">
                          Indoor Air Quality Hack
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                          {block.indoorAirHack}
                        </p>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-[#38BDF8]">
                          Sustainable Alternative
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                          {block.sustainableAlternative}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-slate-200/10 pt-3 text-xs leading-relaxed text-[#94A3B8]">
                      <span className="font-semibold text-[#EDF2F7]">Direct Impact: </span>
                      {block.whyItMatters}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
