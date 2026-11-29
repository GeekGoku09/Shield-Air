import type { AqiTier, DailyAqiPoint } from '../types';

export function classifyAqiTier(aqi: number): AqiTier {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Sensitive';
  if (aqi <= 200) return 'Unhealthy';
  return 'Severe';
}

export function determinePrimaryPollutant(pm25: number, pm10: number, no2: number): string {
  const candidates = [
    { name: 'PM2.5', score: pm25 / 15 },
    { name: 'PM10', score: pm10 / 45 },
    { name: 'NO2', score: no2 / 25 },
  ].sort((a, b) => b.score - a.score);

  return candidates[0]?.name || 'PM2.5';
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  // Strip ASCII control characters except newline/tab where helpful, collapse excess whitespace
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function formatHour12(hour24: number): string {
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${h12}:00 ${suffix}`;
}

export function aggregateOpenMeteoHistory(
  times: string[],
  hourlyAqi: Array<number | null>,
  hourlyPm: Array<number | null>,
  currentIsoTime: string,
  currentAqi: number,
  currentPm25: number
): { history7d: DailyAqiPoint[]; bestVentilationWindow: string } {
  const currentDateKey = currentIsoTime ? currentIsoTime.slice(0, 10) : '';
  const dailyMap = new Map<string, { aqis: number[]; pms: number[] }>();
  const daytimeHourlyPm = new Map<number, number[]>();

  for (let i = 0; i < times.length; i++) {
    const t = times[i];
    if (!t) continue;
    if (currentIsoTime && t > currentIsoTime) continue;

    const dateKey = t.slice(0, 10);
    const hourNum = Number(t.slice(11, 13));
    const aVal = hourlyAqi[i];
    const pVal = hourlyPm[i];

    if (
      typeof aVal === 'number' &&
      Number.isFinite(aVal) &&
      typeof pVal === 'number' &&
      Number.isFinite(pVal)
    ) {
      const entry = dailyMap.get(dateKey) ?? { aqis: [], pms: [] };
      entry.aqis.push(aVal);
      entry.pms.push(pVal);
      dailyMap.set(dateKey, entry);

      if (hourNum >= 10 && hourNum <= 16) {
        const arr = daytimeHourlyPm.get(hourNum) ?? [];
        arr.push(pVal);
        daytimeHourlyPm.set(hourNum, arr);
      }
    }
  }

  const sortedDays = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7);

  const history7d: DailyAqiPoint[] = sortedDays.map(([dateKey, vals], idx) => {
    const isLast = idx === sortedDays.length - 1 || dateKey === currentDateKey;
    const avgAqi = Math.round(vals.aqis.reduce((s, v) => s + v, 0) / vals.aqis.length);
    const avgPm = Number((vals.pms.reduce((s, v) => s + v, 0) / vals.pms.length).toFixed(1));
    const dt = new Date(`${dateKey}T12:00:00Z`);
    const formatted = dt.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });

    return {
      dayLabel: isLast ? 'Today' : formatted,
      aqi: isLast ? currentAqi : avgAqi,
      pm25UgM3: isLast ? currentPm25 : avgPm,
    };
  });

  let bestStartHour = 13;
  let lowestTwoHourPm = Number.POSITIVE_INFINITY;
  for (let h = 10; h <= 15; h++) {
    const h1 = daytimeHourlyPm.get(h) ?? [];
    const h2 = daytimeHourlyPm.get(h + 1) ?? [];
    if (h1.length > 0 && h2.length > 0) {
      const avg =
        (h1.reduce((s, v) => s + v, 0) / h1.length +
          h2.reduce((s, v) => s + v, 0) / h2.length) /
        2;
      if (avg < lowestTwoHourPm) {
        lowestTwoHourPm = avg;
        bestStartHour = h;
      }
    }
  }

  return {
    history7d,
    bestVentilationWindow: `${formatHour12(bestStartHour)} – ${formatHour12(bestStartHour + 2)}`,
  };
}

export function calculateRoomAch(
  roomSqFt: number,
  ceilingFt: number,
  purifierCadr: number
): { volumeCubicFt: number; airChangesPerHour: number; meetsSevereTarget: boolean } {
  const safeArea = Math.max(1, roomSqFt);
  const safeCeiling = Math.max(1, ceilingFt);
  const safeCadr = Math.max(0, purifierCadr);
  const volumeCubicFt = safeArea * safeCeiling;
  const airChangesPerHour = Number(((safeCadr * 60) / volumeCubicFt).toFixed(1));
  return {
    volumeCubicFt,
    airChangesPerHour,
    meetsSevereTarget: airChangesPerHour >= 4.5,
  };
}
