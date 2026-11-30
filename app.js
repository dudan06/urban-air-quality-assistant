// app.js — UI + live data for the Urban Air Quality Assistant.
// Pure logic (AQI bands, advice) lives in aqi.js and is unit-tested;
// this file only touches the DOM and the network.

let aq = null, cityName = 'Bhubaneswar';

async function fetchAQ(lat, lon) {
  const u = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&hourly=pm2_5&forecast_days=1&timezone=auto`;
  const r = await fetch(u); return r.json();
}

function render(d) {
  aq = d.current;
  const [label, color, textColor, msg] = band(aq.us_aqi);
  const hrs = d.hourly.time.slice(0, 24).map((t, i) => ({ t: t.slice(11, 16), v: d.hourly.pm2_5[i] }));
  const max = Math.max(...hrs.map(h => h.v), 1);
  const pos = Math.min(100, Math.max(0, aq.us_aqi / 500 * 100));
  const day = bestWorstHour(hrs.map(h => h.t), hrs.map(h => h.v));
  document.getElementById('result').innerHTML = `
    <h2>${cityName} — now (${aq.time.slice(11, 16)})</h2>
    <div class="aqi-row">
      <div class="aqi" style="color:${textColor}" aria-label="US AQI ${aq.us_aqi}, ${label}">${aq.us_aqi}</div>
      <div>
        <div class="band" style="color:${textColor}">US AQI — ${label}</div>
        <p style="margin:4px 0 0;color:#334155">${msg} European AQI: ${aq.european_aqi}.</p>
      </div>
    </div>
    <div class="scale" role="img" aria-label="AQI scale from 0 Good to 500 Hazardous, current value ${aq.us_aqi}"><div class="marker" style="left:${pos}%"></div></div>
    <div class="scale-labels" aria-hidden="true"><span>0 Good</span><span>100</span><span>200</span><span>300</span><span>500 Hazardous</span></div>
    <div class="card" style="margin-top:14px;background:#f0fdf4;border:1px solid #bbf7d0" aria-label="Today at a glance">
      <b>Today at a glance</b>
      <p style="margin:6px 0 0">Best hour to go out: <b>${day.bestHour}</b> (PM2.5 ${day.bestVal}) · Worst hour: <b>${day.worstHour}</b> (PM2.5 ${day.worstVal}). ${dayTip(day.bestVal)}</p>
    </div>
    <div class="grid" style="margin-top:14px">
      <div class="pill">PM2.5<br><b>${aq.pm2_5}</b> µg/m³</div>
      <div class="pill">PM10<br><b>${aq.pm10}</b> µg/m³</div>
      <div class="pill">NO₂<br><b>${aq.nitrogen_dioxide}</b> µg/m³</div>
      <div class="pill">Ozone<br><b>${aq.ozone}</b> µg/m³</div>
    </div>
    <h3 style="margin-top:16px">PM2.5 — next 24 hours</h3>
    ${hrs.map(h => `<div style="display:flex;gap:8px;align-items:center"><small style="width:40px">${h.t}</small><div class="bar" style="width:${Math.round(h.v / max * 100)}%"></div><small>${h.v}</small></div>`).join('')}`;
  advise();
}

async function quick(lat, lon, name) {
  cityName = name; document.getElementById('city').value = name;
  try { localStorage.setItem('aqa-city', JSON.stringify({ name, lat, lon })); } catch (e) { /* private mode: skip saving */ }
  document.getElementById('result').innerHTML = '<p>Loading…</p>';
  try { render(await fetchAQ(lat, lon)); }
  catch (e) { document.getElementById('result').innerHTML = '<p>Could not load live data — check internet and retry.</p>'; }
}

async function loadCity() {
  const q = document.getElementById('city').value.trim(); if (!q) return;
  document.getElementById('result').innerHTML = '<p>Finding ' + q + '…</p>';
  try {
    const g = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1`)).json();
    if (!g.results) throw 0;
    const p = g.results[0]; cityName = p.name + (p.country ? ', ' + p.country : ''); quick(p.latitude, p.longitude, cityName);
  } catch (e) { document.getElementById('result').innerHTML = '<p>City not found — try a preset city button below.</p>'; }
}

async function compareCities() {
  const cities = [['Bhubaneswar', 20.2961, 85.8245], ['Kolkata', 22.5726, 88.3639], ['Delhi', 28.6139, 77.2090]];
  const box = document.getElementById('compare');
  try {
    const rows = await Promise.all(cities.map(async ([name, lat, lon]) => {
      const d = await fetchAQ(lat, lon); const [label, color] = band(d.current.us_aqi);
      return { name, a: d.current.us_aqi, pm: d.current.pm2_5, label, color };
    }));
    const sorted = sortCities(rows);
    const best = sorted[0], worst = sorted[sorted.length - 1];
    box.innerHTML = `<p>Cleanest right now: <b style="color:${best.color}">${best.name} (AQI ${best.a})</b> · Worst: <b style="color:${worst.color}">${worst.name} (AQI ${worst.a})</b></p>` +
      sorted.map(r => `<div style="display:flex;gap:8px;align-items:center"><small style="width:110px">${r.name}</small><div class="bar" style="width:${Math.round(r.a / Math.max(worst.a, 1) * 100)}%;background:${r.color}"></div><small>AQI ${r.a} · PM2.5 ${r.pm} · ${r.label}</small></div>`).join('');
  } catch (e) { box.innerHTML = '<p>Comparison could not load — check internet and retry.</p>'; }
}

function advise() {
  const plan = document.getElementById('plan').value;
  const a = aq ? aq.us_aqi : 100;
  const sens = document.getElementById('sensitive').value;
  document.getElementById('advice').innerHTML =
    planTips(plan, a, sens).map(t => `<li>${t}</li>`).join('');
}

// Remember your city: open the last city you checked, so the site is
// ready for daily use without typing it again.
let savedCity = null;
try { savedCity = JSON.parse(localStorage.getItem('aqa-city') || 'null'); } catch (e) { savedCity = null; }
if (savedCity && typeof savedCity.lat === 'number' && typeof savedCity.lon === 'number') {
  quick(savedCity.lat, savedCity.lon, savedCity.name);
} else {
  quick(20.2961, 85.8245, 'Bhubaneswar');
}
compareCities();
document.getElementById('sensitive').addEventListener('change', advise);
document.getElementById('plan').addEventListener('change', advise);
advise(); // show default advice immediately, even before live data loads
