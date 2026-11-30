// tests/test-aqi.js — unit tests for the pure logic in aqi.js.
// Run with: npm test   (or: node tests/test-aqi.js)
// No dependencies: plain Node assertions. Exit code 0 = all pass.
const { band, thresholds, planTips, sortCities, bestWorstHour, dayTip } = require('../aqi.js');

let passed = 0, failed = 0;
function check(name, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) { passed++; }
  else { failed++; console.log('FAIL: ' + name + '\n  expected: ' + JSON.stringify(expected) + '\n  actual:   ' + JSON.stringify(actual)); }
}
function has(name, arr, text) {
  const ok = arr.some(t => t.includes(text));
  if (ok) { passed++; }
  else { failed++; console.log('FAIL: ' + name + ' — missing "' + text + '" in ' + JSON.stringify(arr)); }
}

// --- band(): every US AQI boundary ---
check('band 0 is Good', band(0)[0], 'Good');
check('band 50 is Good', band(50)[0], 'Good');
check('band 51 is Moderate', band(51)[0], 'Moderate');
check('band 100 is Moderate', band(100)[0], 'Moderate');
check('band 101 is Unhealthy for sensitive groups', band(101)[0], 'Unhealthy for sensitive groups');
check('band 150 is Unhealthy for sensitive groups', band(150)[0], 'Unhealthy for sensitive groups');
check('band 151 is Unhealthy', band(151)[0], 'Unhealthy');
check('band 200 is Unhealthy', band(200)[0], 'Unhealthy');
check('band 201 is Very unhealthy', band(201)[0], 'Very unhealthy');
check('band 300 is Very unhealthy', band(300)[0], 'Very unhealthy');
check('band 301 is Hazardous', band(301)[0], 'Hazardous');
check('band 500 is Hazardous', band(500)[0], 'Hazardous');
check('band label for 100 mentions Moderate', band(100)[2].length > 0, true); // text color present

// --- thresholds(): sensitive groups feel bad air one band earlier ---
check('not sensitive, AQI 60: not bad', thresholds(60, false).bad, false);
check('sensitive, AQI 60: bad', thresholds(60, true).bad, true);
check('not sensitive, AQI 120: not veryBad', thresholds(120, false).veryBad, false);
check('sensitive, AQI 120: veryBad', thresholds(120, true).veryBad, true);
check('AQI 301 is hazardous for everyone', thresholds(301, false).hazardous, true);
check('AQI 300 is not hazardous', thresholds(300, false).hazardous, false);

// --- planTips(): right advice per plan, AQI and group ---
has('run at AQI 40: safe to run', planTips('run', 40, 'none'), 'Great day for a run');
has('run at AQI 160: swap to indoor', planTips('run', 160, 'none'), 'indoor exercise');
has('kids at AQI 160: keep indoors', planTips('kids', 160, 'none'), 'Keep play indoors');
has('kids at AQI 40: outdoor play fine', planTips('kids', 40, 'none'), 'Outdoor play is fine');
has('sleep at AQI 160: windows shut', planTips('sleep', 160, 'none'), 'Keep windows shut');
has('sleep at AQI 40: windows open fine', planTips('sleep', 40, 'none'), 'Windows open is fine');
has('AQI 350: hazardous warning', planTips('run', 350, 'none'), 'AQI above 300');
has('sensitive group gets its own tip', planTips('run', 80, 'asthma'), 'Sensitive group (asthma)');
has('low-emission tip always present', planTips('commute', 40, 'none'), 'Low-emission routine');
has('cook tip mentions exhaust fan', planTips('cook', 40, 'none'), 'exhaust fan');
has('unknown plan falls back to run tips', planTips('dance', 40, 'none'), 'Great day for a run');
check('planTips returns an array', Array.isArray(planTips('run', 40, 'none')), true);

// --- sortCities(): cleanest first ---
check('sortCities cleanest first', sortCities([{ name: 'Delhi', a: 230 }, { name: 'Bhubaneswar', a: 100 }, { name: 'Kolkata', a: 121 }]).map(r => r.name), ['Bhubaneswar', 'Kolkata', 'Delhi']);
check('sortCities does not mutate input', (() => { const rows = [{ name: 'B', a: 2 }, { name: 'A', a: 1 }]; sortCities(rows); return rows[0].name; })(), 'B');

// --- bestWorstHour(): cleanest and dirtiest hour of the day ---
check('bestWorstHour finds best and worst', bestWorstHour(['05:00', '09:00', '14:00', '21:00'], [20, 55, 30, 90]), { bestHour: '05:00', bestVal: 20, worstHour: '21:00', worstVal: 90 });
check('bestWorstHour single hour', bestWorstHour(['07:00'], [42]), { bestHour: '07:00', bestVal: 42, worstHour: '07:00', worstVal: 42 });
check('bestWorstHour ties keep first', bestWorstHour(['06:00', '07:00'], [25, 25]), { bestHour: '06:00', bestVal: 25, worstHour: '06:00', worstVal: 25 });

// --- dayTip(): one-line plan for the cleanest hour ---
has('dayTip clean hour: run', [dayTip(20)], 'good time for a run');
has('dayTip medium hour: avoid busy roads', [dayTip(60)], 'avoid busy roads');
has('dayTip bad hour: wear a mask', [dayTip(120)], 'wear a mask');

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
