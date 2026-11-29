import React, { useMemo, useState } from 'react';
import { ExternalLink, RefreshCw, Search, Wind } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AqiTier, CityAirReport, DailyAqiPoint } from '../types';
import { GENERATED_IMAGES } from '../data/impactModel';
import { isSafeHttpUrl } from '../lib/airQualityUtils';

interface CityBannerProps {
  report: CityAirReport | null;
  loading: boolean;
  error: string | null;
  onSearchCity: (city: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const PRESET_CITIES = [
  'Delhi',
  'Gurugram',
  'Noida',
  'Lucknow',
  'Patna',
  'Kanpur',
  'Mumbai',
  'Kolkata',
];

function getTierStyles(tier: AqiTier): { text: string; bar: string; hex: string; label: string } {
  switch (tier) {
    case 'Good':
      return { text: 'text-[#34D399]', bar: 'bg-[#34D399]', hex: '#34D399', label: 'Good Air Quality' };
    case 'Moderate':
      return { text: 'text-[#FBBF24]', bar: 'bg-[#FBBF24]', hex: '#FBBF24', label: 'Moderate Smog' };
    case 'Sensitive':
      return { text: 'text-[#FB923C]', bar: 'bg-[#FB923C]', hex: '#FB923C', label: 'Unhealthy for Sensitive Groups' };
    case 'Unhealthy':
      return { text: 'text-[#F97316]', bar: 'bg-[#F97316]', hex: '#F97316', label: 'Unhealthy Winter Smog' };
    case 'Severe':
      return { text: 'text-[#F87171]', bar: 'bg-[#F87171]', hex: '#F87171', label: 'Severe Smog Alert' };
  }
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: DailyAqiPoint }>;
}

const AqiTrendTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200/15 bg-[#0B1015]/95 px-3 py-2 text-xs shadow-lg">
      <div className="font-medium text-[#EDF2F7]">{point.dayLabel}</div>
      <div className="mt-1 flex items-center gap-3 font-mono tabular-nums">
        <span className="text-[#38BDF8]">AQI {point.aqi}</span>
        <span className="text-[#94A3B8]">{point.pm25UgM3} ug/m3</span>
      </div>
    </div>
  );
};

export const CityBanner: React.FC<CityBannerProps> = ({
  report,
  loading,
  error,
  onSearchCity,
  searchInputRef,
}) => {
  const [cityQuery, setCityQuery] = useState(report?.city ?? 'Delhi');
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cityQuery.trim()) {
      onSearchCity(cityQuery.trim());
    }
  };

  const handlePresetClick = (city: string) => {
    setCityQuery(city);
    onSearchCity(city);
  };

  const tierStyle = report ? getTierStyles(report.aqiTier) : getTierStyles('Moderate');

  const trendStats = useMemo(() => {
    const points = report?.history7d ?? [];
    if (points.length === 0) return null;
    const avgAqi = Math.round(points.reduce((sum, p) => sum + p.aqi, 0) / points.length);
    const peakAqi = Math.max(...points.map((p) => p.aqi));
    const first = points[0].aqi;
    const last = points[points.length - 1].aqi;
    const delta = last - first;
    const trajectory =
      delta >= 12 ? 'Building Smog' : delta <= -12 ? 'Clearing Trend' : 'Steady Pattern';
    return { points, avgAqi, peakAqi, trajectory };
  }, [report]);

  return (
    <section className="relative overflow-hidden border-b border-slate-200/10 bg-[#0B1015]">
      {/* Atmospheric Hero Backdrop with Measured Dark Contrast Scrim */}
      <div className="absolute inset-0 pointer-events-none">
        {!imgFailed ? (
          <img
            src={GENERATED_IMAGES.heroSkyline}
            alt="Winter urban skyline veiled in atmospheric inversion mist"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover opacity-35"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(ellipse_at_top_right,_rgba(56,189,248,0.14),_transparent_55%),linear-gradient(180deg,#121922_0%,#0B1015_100%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1015] via-[#0B1015]/88 to-[#0B1015]/72" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1015] via-transparent to-[#0B1015]/60" />
      </div>

      <div className="relative mx-auto max-w-[1280px] px-5 py-8 sm:px-8 lg:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left Column: Grounded Local Smog Intelligence */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                <span>{report?.dataSourceLabel ?? 'Live Open-Meteo Telemetry'}</span>
                <span aria-hidden="true">·</span>
                <span>{report ? report.countryOrRegion : 'Indian Urban Winter Watch'}</span>
                {report && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Air Window {report.bestVentilationWindow}
                    </span>
                  </>
                )}
              </div>

              {loading ? (
                <div className="mt-4 space-y-3" aria-live="polite">
                  <div className="h-10 w-64 animate-pulse rounded-md bg-[#18222E]" />
                  <div className="h-4 w-full max-w-xl animate-pulse rounded bg-[#18222E]" />
                  <div className="h-4 w-5/6 max-w-lg animate-pulse rounded bg-[#18222E]" />
                </div>
              ) : error ? (
                <div className="mt-4 rounded-xl border border-[#F87171]/30 bg-[#121922]/95 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h1 className="font-display text-2xl font-semibold text-[#EDF2F7]">
                        Unable to fetch live conditions for {cityQuery}
                      </h1>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">{error}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSearchCity(cityQuery)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/15 bg-[#18222E] px-3 py-2 text-xs font-medium text-[#EDF2F7] hover:bg-[#1F2C3B] whitespace-nowrap shrink-0"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Retry
                    </button>
                  </div>
                </div>
              ) : report ? (
                <>
                  <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#EDF2F7] sm:text-4xl [text-wrap:balance]">
                    {report.city} Winter Air &amp; Community Action
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-[15px]">
                    {report.summary}
                  </p>
                  <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#94A3B8]">
                    <span className="font-semibold text-[#EDF2F7]">Family Guidance: </span>
                    {report.healthAdvisory}
                  </p>
                </>
              ) : (
                <>
                  <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#EDF2F7] sm:text-4xl [text-wrap:balance]">
                    Navigate severe winter smog together
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#CBD5E1]">
                    Search any Indian city to pull live air quality telemetry, build a low-emission daily family routine, and measure the exact PM2.5 and carbon impact of your household swaps.
                  </p>
                </>
              )}
            </div>

            {/* Grounded Web Sources */}
            {!loading && report && report.groundingSources.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200/10 pt-4 text-xs text-[#94A3B8]">
                <span className="font-medium text-[#CBD5E1]">Data &amp; web sources:</span>
                {report.groundingSources
                  .filter((src) => isSafeHttpUrl(src.url))
                  .map((src, idx) => (
                    <a
                      key={`${src.url}-${idx}`}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#38BDF8] hover:underline max-w-[220px] truncate"
                    >
                      <span className="truncate">{src.title}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ))}
              </div>
            )}
          </div>

          {/* Right Column: City Search + Live AQI Telemetry Card */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200/10 bg-[#121922]/90 p-5 lg:col-span-5">
            <div>
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <label htmlFor="city-search-input" className="sr-only">
                  Search Indian city for winter air quality
                </label>
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                  <input
                    ref={searchInputRef}
                    id="city-search-input"
                    type="text"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder="Enter Indian city (e.g., Delhi, Lucknow, Patna)"
                    className="w-full rounded-lg border border-slate-200/15 bg-[#0B1015] py-2.5 pl-9 pr-3 text-sm text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !cityQuery.trim()}
                  className="rounded-lg bg-[#38BDF8] px-4 py-2.5 text-xs font-semibold text-[#0B1015] transition-colors hover:bg-[#7DD3FC] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {loading ? 'Checking...' : 'Check Air'}
                </button>
              </form>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {PRESET_CITIES.map((city) => {
                  const isCurrent = report?.city.toLowerCase() === city.toLowerCase();
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => handlePresetClick(city)}
                      disabled={loading}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isCurrent
                          ? 'bg-[#1E293B] text-[#38BDF8] border border-[#38BDF8]/40'
                          : 'bg-[#0B1015]/70 text-[#94A3B8] border border-slate-200/10 hover:text-[#EDF2F7]'
                      }`}
                    >
                      {city}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Numeric AQI Readout */}
            {loading ? (
              <div className="mt-5 grid grid-cols-3 gap-4 border-t border-slate-200/10 pt-4">
                <div className="h-14 animate-pulse rounded bg-[#18222E]" />
                <div className="h-14 animate-pulse rounded bg-[#18222E]" />
                <div className="h-14 animate-pulse rounded bg-[#18222E]" />
              </div>
            ) : report ? (
              <div className="mt-5 border-t border-slate-200/10 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Wind className={`h-4 w-4 ${tierStyle.text}`} />
                    <span className={`text-sm font-semibold ${tierStyle.text}`}>
                      {tierStyle.label}
                    </span>
                  </div>
                  <span className="text-xs text-[#94A3B8] truncate max-w-[200px]">
                    {report.inversionStatus}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs text-[#94A3B8]">US AQI</div>
                    <div className={`mt-0.5 font-mono text-2xl font-semibold tabular-nums ${tierStyle.text}`}>
                      {report.aqi}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#94A3B8]">PM2.5 Level</div>
                    <div className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-[#EDF2F7]">
                      {report.pm25UgM3}
                      <span className="ml-1 text-xs font-normal text-[#94A3B8]">ug/m3</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#94A3B8]">PM10 / NO2</div>
                    <div className="mt-1 font-mono text-sm font-medium tabular-nums text-[#EDF2F7]">
                      {report.pm10UgM3 ?? '--'} / {report.no2UgM3 ?? '--'}
                    </div>
                    <div className="text-[11px] text-[#64748B]">Driver: {report.primaryPollutant}</div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* 7-Day Historical AQI Trend Chart Strip */}
        {loading ? (
          <div className="mt-6 h-44 animate-pulse rounded-xl border border-slate-200/10 bg-[#121922]/90" />
        ) : trendStats && trendStats.points.length > 0 ? (
          <div
            role="region"
            aria-label={`7-day historical AQI trend for ${report?.city ?? 'selected city'}`}
            className="mt-6 rounded-xl border border-slate-200/10 bg-[#121922]/90 p-5"
          >
            <p className="sr-only">
              7-day AQI trend for {report?.city}: average AQI {trendStats.avgAqi}, peak AQI{' '}
              {trendStats.peakAqi}, trajectory {trendStats.trajectory}.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                <span className="font-display text-sm font-semibold text-[#EDF2F7]">
                  7-Day Historical AQI Trend
                </span>
                <span aria-hidden="true">·</span>
                <span>{report?.city}</span>
                <span aria-hidden="true">·</span>
                <span className={tierStyle.text}>{trendStats.trajectory}</span>
              </div>

              <div className="flex items-center gap-5 text-xs font-mono tabular-nums text-[#94A3B8]">
                <span>
                  7d Avg <strong className="text-[#EDF2F7]">{trendStats.avgAqi}</strong>
                </span>
                <span>
                  7d Peak <strong className="text-[#EDF2F7]">{trendStats.peakAqi}</strong>
                </span>
                <span>
                  Sensitive Threshold <strong className="text-[#FBBF24]">100</strong>
                </span>
              </div>
            </div>

            <div className="mt-3 h-36 w-full" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendStats.points}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="aqiTrendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={tierStyle.hex} stopOpacity={0.32} />
                      <stop offset="95%" stopColor={tierStyle.hex} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="rgba(148, 163, 184, 0.10)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="dayLabel"
                    tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, (dataMax: number) => Math.max(120, Math.ceil((dataMax + 15) / 25) * 25)]}
                  />
                  <Tooltip content={<AqiTrendTooltip />} cursor={{ stroke: 'rgba(56,189,248,0.35)' }} />
                  <ReferenceLine
                    y={100}
                    stroke="rgba(251, 191, 36, 0.45)"
                    strokeDasharray="4 4"
                  />
                  <Area
                    type="monotone"
                    dataKey="aqi"
                    stroke={tierStyle.hex}
                    strokeWidth={2}
                    fill="url(#aqiTrendFill)"
                    activeDot={{ r: 4, fill: tierStyle.hex, stroke: '#0B1015', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
};
