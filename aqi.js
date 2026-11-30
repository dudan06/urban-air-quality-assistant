// aqi.js — pure air-quality logic for the Urban Air Quality Assistant.
// No DOM, no network: every function here is a pure function of its inputs,
// so it can be unit-tested in Node (tests/test-aqi.js) and in the browser
// (tests.html). The app wires these up in app.js.

// US AQI bands. Each band returns [label, barColor, textColor, message].
// barColor is used for bars/markers; textColor is a darker variant that
// passes WCAG contrast on a white background (the bright bar colors do not).
function band(a) {
  if (a <= 50)  return ['Good', '#22c55e', '#15803d', 'Air is clean — enjoy outdoors.'];
  if (a <= 100) return ['Moderate', '#eab308', '#854d0e', 'Okay for most people; sensitive people, keep outdoor time shorter.'];
  if (a <= 150) return ['Unhealthy for sensitive groups', '#f97316', '#9a3412', 'Sensitive groups (asthma, kids, elderly): limit long outdoor exertion.'];
  if (a <= 200) return ['Unhealthy', '#ef4444', '#b91c1c', 'Everyone: avoid long outdoor exertion; prefer indoors.'];
  if (a <= 300) return ['Very unhealthy', '#a855f7', '#6b21a8', 'Avoid outdoors; keep windows shut at peak hours.'];
  return ['Hazardous', '#7f1d1d', '#7f1d1d', 'Stay indoors; use a mask + purifier if you must go out.'];
}

// Sensitive groups feel the same air sooner: their "bad" starts one band earlier.
function thresholds(aqi, sensitive) {
  return {
    bad: sensitive ? aqi > 50 : aqi > 100,
    veryBad: sensitive ? aqi > 100 : aqi > 150,
    hazardous: aqi > 300
  };
}

// planTips(plan, aqi, sens) -> array of advice strings, in display order.
// plan: 'run' | 'commute' | 'cook' | 'kids' | 'sleep'
// aqi: US AQI number (defaults to 100 when live data has not loaded yet)
// sens: 'none' | 'asthma' | 'kids' | 'elderly' | 'pregnant'
function planTips(plan, aqi, sens) {
  const a = typeof aqi === 'number' ? aqi : 100;
  const sensitive = sens !== 'none';
  const t = thresholds(a, sensitive);
  const tips = {
    run: t.bad
      ? ['Run early morning (5–7 AM) when PM2.5 is usually lowest — check the hourly bars above.', 'If AQI stays above 150, swap the run for indoor exercise today.', 'Wear a well-fitted mask if you run near traffic.']
      : ['Great day for a run — AQI is in the safe range.', 'Still avoid main roads at rush hour; side streets have cleaner air.'],
    commute: [
      'Prefer bus/metro over a bike in traffic — you breathe far less exhaust.',
      'If you must use a two-wheeler, wear a mask and keep a little distance from buses/trucks.',
      'Travel before 9 AM or after 7 PM when traffic pollution dips.'
    ],
    cook: [
      'Always switch on the kitchen exhaust fan while cooking — indoor PM2.5 spikes fast.',
      'Open a window on the opposite side for cross-ventilation for 10–15 min after cooking.',
      'Avoid incense/agarbatti indoors when outdoor AQI is already bad.'
    ],
    kids: t.veryBad
      ? ['Keep play indoors today — AQI is unhealthy for children.', 'If they go out, keep it short and away from traffic.']
      : ['Outdoor play is fine, but pick a park away from main roads.', 'Avoid the 8–10 AM and 6–9 PM traffic peaks.'],
    sleep: t.bad
      ? ['Keep windows shut tonight; ventilate for 15 min in the early morning instead.', 'A damp cloth wipe of the room + a fan helps settle dust.']
      : ['Windows open is fine tonight — air is clean.']
  };
  const low = [
    'Low-emission routine: walk or cycle for trips under 2 km instead of a bike/car.',
    'Share rides / take the bus for the daily commute — one bus replaces ~30 cars.'
  ];
  const extra = [];
  if (t.hazardous) extra.push('⚠️ AQI above 300 — hazardous: stay indoors, keep windows shut, run a purifier if you have one, and wear a well-fitted N95 mask if you must go out. Avoid cooking smoke / incense indoors today.');
  else if (t.veryBad) extra.push('AQI is in the unhealthy range — keep any outdoor time short and avoid busy roads.');
  if (sensitive) extra.push('Sensitive group (' + sens + '): keep inhaler/medicines handy, prefer indoor air, and check the hourly PM2.5 bars above for the cleanest hour before going out.');
  return [...(tips[plan] || tips.run), ...extra, ...low];
}

// Sort city rows cleanest-first (pure, used by the comparison card).
function sortCities(rows) {
  return [...rows].sort((x, y) => x.a - y.a);
}

// bestWorstHour(times, values) -> {bestHour, bestVal, worstHour, worstVal}.
// times: ['05:00', ...], values: matching PM2.5 numbers. Pure: used by the
// "Today at a glance" box so people can plan their day at one look.
function bestWorstHour(times, values) {
  let best = 0, worst = 0;
  for (let i = 1; i < values.length; i++) {
    if (values[i] < values[best]) best = i;
    if (values[i] > values[worst]) worst = i;
  }
  return { bestHour: times[best], bestVal: values[best], worstHour: times[worst], worstVal: values[worst] };
}

// dayTip(bestVal) -> one-line plan for the cleanest hour of the day.
function dayTip(bestVal) {
  if (bestVal <= 35) return 'Best hour is clean — good time for a run, walk or kids playing outside.';
  if (bestVal <= 75) return 'Best hour is okay — outdoor plans are fine, but avoid busy roads.';
  return 'Even the best hour is polluted today — keep outdoor time short and wear a mask.';
}

// Node export (harmless in the browser: `module` is undefined there).
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { band, thresholds, planTips, sortCities, bestWorstHour, dayTip };
    }
