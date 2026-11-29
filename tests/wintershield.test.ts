import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateDirectImpact } from '../src/data/impactModel.ts';
import {
  aggregateOpenMeteoHistory,
  calculateRoomAch,
  classifyAqiTier,
  determinePrimaryPollutant,
  isSafeHttpUrl,
  sanitizeText,
} from '../src/lib/airQualityUtils.ts';

test('classifyAqiTier maps US EPA AQI breakpoints accurately', () => {
  assert.equal(classifyAqiTier(0), 'Good');
  assert.equal(classifyAqiTier(50), 'Good');
  assert.equal(classifyAqiTier(51), 'Moderate');
  assert.equal(classifyAqiTier(100), 'Moderate');
  assert.equal(classifyAqiTier(101), 'Sensitive');
  assert.equal(classifyAqiTier(150), 'Sensitive');
  assert.equal(classifyAqiTier(151), 'Unhealthy');
  assert.equal(classifyAqiTier(200), 'Unhealthy');
  assert.equal(classifyAqiTier(201), 'Severe');
  assert.equal(classifyAqiTier(412), 'Severe');
});

test('determinePrimaryPollutant identifies dominant driver relative to WHO baselines', () => {
  assert.equal(determinePrimaryPollutant(180, 190, 60), 'PM2.5');
  assert.equal(determinePrimaryPollutant(15, 220, 20), 'PM10');
  assert.equal(determinePrimaryPollutant(12, 30, 140), 'NO2');
});

test('isSafeHttpUrl allows only http/https schemes and blocks unsafe URIs', () => {
  assert.equal(isSafeHttpUrl('https://open-meteo.com/en/docs/air-quality-api'), true);
  assert.equal(isSafeHttpUrl('http://cpcb.nic.in'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('not-a-url'), false);
});

test('sanitizeText strips control characters and enforces max length', () => {
  assert.equal(sanitizeText('  Delhi\u0000\u0007 NCR  ', 20), 'Delhi NCR');
  assert.equal(sanitizeText('abcdef', 4), 'abcd');
  assert.equal(sanitizeText(12345, 10), '');
});

test('aggregateOpenMeteoHistory excludes future forecast hours and selects cleanest midday window', () => {
  const times = [
    '2026-11-23T12:00',
    '2026-11-24T12:00',
    '2026-11-25T12:00',
    '2026-11-26T12:00',
    '2026-11-27T12:00',
    '2026-11-28T12:00',
    '2026-11-29T10:00',
    '2026-11-29T11:00',
    '2026-11-29T13:00',
    '2026-11-29T14:00',
    '2026-11-29T23:00', // future forecast hour beyond currentIsoTime
  ];
  const hourlyAqi = [180, 195, 210, 205, 190, 215, 240, 230, 165, 160, 310];
  const hourlyPm = [130, 145, 160, 155, 140, 165, 190, 180, 95, 90, 260];

  const { history7d, bestVentilationWindow } = aggregateOpenMeteoHistory(
    times,
    hourlyAqi,
    hourlyPm,
    '2026-11-29T21:30',
    226,
    227.2
  );

  assert.equal(history7d.length, 7);
  assert.equal(history7d[6].dayLabel, 'Today');
  assert.equal(history7d[6].aqi, 226);
  assert.equal(history7d[6].pm25UgM3, 227.2);
  assert.equal(bestVentilationWindow, '1:00 PM – 3:00 PM');
});

test('calculateDirectImpact returns zero reductions when all habits are zeroed out', () => {
  const zeroResult = calculateDirectImpact({
    carTripsReplacedPerWeek: 0,
    avgTripDistanceKm: 5,
    idleMinutesEliminatedPerDay: 0,
    useInductionAndExhaust: false,
    sealDraftsAndFilterHours: 0,
    shiftOutdoorExerciseToMidday: false,
    householdSize: 4,
  });

  assert.equal(zeroResult.weeklyCo2SavedKg, 0);
  assert.equal(zeroResult.seasonCo2SavedKg, 0);
  assert.equal(zeroResult.weeklyPm25EmittedAvoidedG, 0);
  assert.equal(zeroResult.weeklyNoxAvoidedG, 0);
  assert.equal(zeroResult.indoorExposureDropPct, 0);
  assert.equal(zeroResult.breakdown.length, 5);
});

test('calculateDirectImpact computes realistic compounded exposure and seasonal CO2 savings', () => {
  const activeResult = calculateDirectImpact({
    carTripsReplacedPerWeek: 10,
    avgTripDistanceKm: 6,
    idleMinutesEliminatedPerDay: 10,
    useInductionAndExhaust: true,
    sealDraftsAndFilterHours: 16,
    shiftOutdoorExerciseToMidday: true,
    householdSize: 3,
  });

  assert.ok(activeResult.weeklyCo2SavedKg > 20);
  assert.equal(activeResult.seasonCo2SavedKg, Math.round(activeResult.weeklyCo2SavedKg * 12));
  assert.ok(activeResult.weeklyPm25EmittedAvoidedG > 5);
  assert.ok(activeResult.indoorExposureDropPct > 50 && activeResult.indoorExposureDropPct <= 88);
});

test('calculateRoomAch validates 4.5 ACH severe-smog target threshold', () => {
  const bedroomCRBox = calculateRoomAch(240, 9, 450);
  assert.equal(bedroomCRBox.volumeCubicFt, 2160);
  assert.equal(bedroomCRBox.airChangesPerHour, 12.5);
  assert.equal(bedroomCRBox.meetsSevereTarget, true);

  const undersized = calculateRoomAch(500, 10, 180);
  assert.equal(undersized.airChangesPerHour, 2.2);
  assert.equal(undersized.meetsSevereTarget, false);
});
