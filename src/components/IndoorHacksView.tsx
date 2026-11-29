import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { GENERATED_IMAGES } from '../data/impactModel';

export const IndoorHacksView: React.FC = () => {
  const [roomSqFt, setRoomSqFt] = useState(240);
  const [ceilingFt, setCeilingFt] = useState(9);
  const [purifierCadr, setPurifierCadr] = useState(320);
  const [sanctuaryImgFailed, setSanctuaryImgFailed] = useState(false);
  const [diyImgFailed, setDiyImgFailed] = useState(false);

  const volumeCubicFt = roomSqFt * ceilingFt;
  const airChangesPerHour =
    volumeCubicFt > 0 ? Number(((purifierCadr * 60) / volumeCubicFt).toFixed(1)) : 0;
  const meetsSevereTarget = airChangesPerHour >= 4.5;

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8">
      <div className="border-b border-slate-200/10 pb-5">
        <h2 className="font-display text-2xl font-semibold text-[#EDF2F7]">
          Indoor Air Quality Hacks &amp; Clean-Air Sanctuary Guide
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-[#94A3B8]">
          When winter inversions trap smoke outside, indoor air quality depends on mechanical filtration, draft sealing, and eliminating indoor combustion.
        </p>
      </div>

      {/* Visual Guides Grid */}
      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Card 1: Clean Air Sanctuary */}
        <article className="overflow-hidden rounded-xl border border-slate-200/10 bg-[#121922]">
          <div className="aspect-[4/3] w-full overflow-hidden bg-[#18222E]">
            {!sanctuaryImgFailed ? (
              <img
                src={GENERATED_IMAGES.indoorSanctuary}
                alt="Winter apartment living room with matte dark HEPA air purifier near sealed windows"
                referrerPolicy="no-referrer"
                onError={() => setSanctuaryImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#18222E] p-6 text-center">
                <ShieldCheck className="h-10 w-10 text-[#34D399]" />
                <span className="mt-2 text-sm font-medium text-[#CBD5E1]">
                  Clean-Air Sanctuary Room Setup
                </span>
              </div>
            )}
          </div>

          <div className="p-6">
            <div className="text-xs text-[#94A3B8]">
              Indoor Sanctuary · Positive Habits · Zero Combustion
            </div>
            <h3 className="mt-1.5 font-display text-xl font-semibold text-[#EDF2F7]">
              Designate One Clean-Air Sleeping Room
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
              You do not need expensive purifiers in every room to protect your family. Sealing and filtering the primary bedrooms where everyone spends 8–10 consecutive hours cuts cumulative winter PM2.5 inhalation dramatically.
            </p>
            <ul className="mt-4 space-y-2 border-t border-slate-200/10 pt-4 text-xs leading-relaxed text-[#94A3B8]">
              <li>
                <strong className="text-[#EDF2F7]">1. Seal leaky frames: </strong>
                Apply removable silicone V-strip tape to window sashes and tuck a draft snake under bedroom doors during alerts.
              </li>
              <li>
                <strong className="text-[#EDF2F7]">2. Keep humidity at 40–50%: </strong>
                Dry winter air suspends fine dust longer and irritates airways; balanced humidity helps particles settle onto floors for damp mopping.
              </li>
              <li>
                <strong className="text-[#EDF2F7]">3. Ban indoor smoke &amp; candles: </strong>
                Skip incense, wood fireplaces, and paraffin candles during smog days—one scented candle indoors can equal heavy street exhaust.
              </li>
            </ul>
          </div>
        </article>

        {/* Card 2: DIY Corsi-Rosenthal Box */}
        <article className="overflow-hidden rounded-xl border border-slate-200/10 bg-[#121922]">
          <div className="aspect-[4/3] w-full overflow-hidden bg-[#18222E]">
            {!diyImgFailed ? (
              <img
                src={GENERATED_IMAGES.diyBoxFilter}
                alt="DIY Corsi-Rosenthal box air purifier cube made of four pleated MERV-13 filters and a box fan"
                referrerPolicy="no-referrer"
                onError={() => setDiyImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#18222E] p-6 text-center">
                <ShieldCheck className="h-10 w-10 text-[#38BDF8]" />
                <span className="mt-2 text-sm font-medium text-[#CBD5E1]">
                  DIY MERV-13 Corsi-Rosenthal Filter Cube
                </span>
              </div>
            )}
          </div>

          <div className="p-6">
            <div className="text-xs text-[#94A3B8]">
              DIY Filtration · ~450 CFM CADR · Community Proven
            </div>
            <h3 className="mt-1.5 font-display text-xl font-semibold text-[#EDF2F7]">
              Build a High-Output DIY MERV-13 Filter Cube
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
              When commercial HEPA units sell out or exceed household budgets, a 4-sided Corsi-Rosenthal cube delivers clean-air airflow matching purifiers costing five times more.
            </p>
            <ul className="mt-4 space-y-2 border-t border-slate-200/10 pt-4 text-xs leading-relaxed text-[#94A3B8]">
              <li>
                <strong className="text-[#EDF2F7]">Materials: </strong>
                Four 20x20x1 MERV-13 (or FPR 10) pleated filters, one modern 20-inch box fan, cardboard base, and duct tape.
              </li>
              <li>
                <strong className="text-[#EDF2F7]">Assembly: </strong>
                Point all filter airflow arrows inward, tape all seams airtight, and mount the box fan on top blowing upward with corner shrouds taped.
              </li>
              <li>
                <strong className="text-[#EDF2F7]">Why it works: </strong>
                Four filters reduce airflow resistance so the fan stays whisper-quiet on low while scrubbing PM2.5 across large living spaces.
              </li>
            </ul>
          </div>
        </article>
      </div>

      {/* Interactive Room ACH Sizing Calculator */}
      <section className="mt-8 rounded-xl border border-slate-200/10 bg-[#121922] p-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h3 className="font-display text-xl font-semibold text-[#EDF2F7]">
              Room Filtration Sizing Check (Air Changes per Hour)
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
              During severe winter smog, aim for at least <span className="font-mono text-[#EDF2F7]">4.5 ACH</span> (clean air volume cycled 4.5 times every hour) in your bedroom or main living space.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="room-sqft" className="block text-xs font-medium text-[#CBD5E1]">
                  Room Area (sq ft)
                </label>
                <input
                  id="room-sqft"
                  type="number"
                  min={50}
                  max={2000}
                  value={roomSqFt}
                  onChange={(e) => setRoomSqFt(Math.max(50, Number(e.target.value) || 50))}
                  className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 font-mono text-sm tabular-nums text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="ceiling-ft" className="block text-xs font-medium text-[#CBD5E1]">
                  Ceiling Height (ft)
                </label>
                <input
                  id="ceiling-ft"
                  type="number"
                  min={7}
                  max={20}
                  value={ceilingFt}
                  onChange={(e) => setCeilingFt(Math.max(7, Number(e.target.value) || 8))}
                  className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 font-mono text-sm tabular-nums text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="purifier-cadr" className="block text-xs font-medium text-[#CBD5E1]">
                  Purifier CADR (CFM)
                </label>
                <input
                  id="purifier-cadr"
                  type="number"
                  min={40}
                  max={1000}
                  value={purifierCadr}
                  onChange={(e) => setPurifierCadr(Math.max(40, Number(e.target.value) || 100))}
                  className="mt-1 w-full rounded-lg border border-slate-200/15 bg-[#0B1015] px-3 py-2 font-mono text-sm tabular-nums text-[#EDF2F7] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPurifierCadr(180)}
                className="rounded-md border border-slate-200/15 bg-[#0B1015] px-2.5 py-1 text-xs text-[#94A3B8] hover:text-[#EDF2F7]"
              >
                Small Bedroom HEPA (180 CFM)
              </button>
              <button
                type="button"
                onClick={() => setPurifierCadr(320)}
                className="rounded-md border border-slate-200/15 bg-[#0B1015] px-2.5 py-1 text-xs text-[#94A3B8] hover:text-[#EDF2F7]"
              >
                Large Living Room HEPA (320 CFM)
              </button>
              <button
                type="button"
                onClick={() => setPurifierCadr(450)}
                className="rounded-md border border-slate-200/15 bg-[#0B1015] px-2.5 py-1 text-xs text-[#94A3B8] hover:text-[#EDF2F7]"
              >
                DIY Corsi-Rosenthal Cube (450 CFM)
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/10 bg-[#0B1015] p-5 lg:col-span-5">
            <div className="text-xs text-[#94A3B8]">Calculated Clean Air Rate</div>
            <div
              className={`mt-1 font-mono text-4xl font-semibold tabular-nums ${
                meetsSevereTarget ? 'text-[#34D399]' : 'text-[#FBBF24]'
              }`}
            >
              {airChangesPerHour} ACH
            </div>
            <div
              className={`mt-2 text-xs font-semibold ${
                meetsSevereTarget ? 'text-[#34D399]' : 'text-[#FBBF24]'
              }`}
            >
              {meetsSevereTarget
                ? 'Target Met — Sufficient for Severe Smog Days'
                : 'Below 4.5 ACH Target — Increase Speed or Add a Second Unit'}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
              Room volume is{' '}
              <span className="font-mono tabular-nums text-[#EDF2F7]">
                {volumeCubicFt.toLocaleString()} cu ft
              </span>
              . Keep doors closed to preserve this clean-air exchange rate overnight.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
