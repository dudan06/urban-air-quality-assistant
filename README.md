# Urban Air Quality Assistant — PromptWars Challenge 06

**Live:** https://urban-air-quality-assistant-wheat.vercel.app/
**Repo:** https://github.com/dudan06/urban-air-quality-assistant
**Attempt 1 (30 Nov 2026, 05:38 IST): AI score 70.97/100, rank #1523/58000** — Problem Alignment 98, Security 85, Code Quality 63, Efficiency 60, Accessibility 45, Testing 0.
**Attempt 2 (30 Nov 2026, 06:03 IST): AI score 70.97/100, rank #1523/58001** — identical breakdown; the repo still had v4 code, so the fixes were not visible to the evaluator.

## What it does
- **Live AQI for any city in the world:** type any city name (London, Tokyo, New York, Sydney…) — worldwide geocoding finds the place and live Open-Meteo / CAMS data loads for it. Quick buttons for Bhubaneswar, Kolkata, Delhi, Mumbai, London, New York, Tokyo, Sydney.
- **City comparison:** Bhubaneswar vs Kolkata vs Delhi, same hour, same data source — cleanest/worst highlighted, with a refresh button.
- **Sensitive groups:** a picker (asthma / young kids / elderly 65+ / pregnant / none). A sensitive group hits the "bad" threshold one AQI band earlier (bad above 50 instead of 100, very bad above 100 instead of 150), and gets its own tip (medicines handy, pick the cleanest hour from the PM2.5 bars).
- **Edge cases:** AQI > 300 (hazardous) gives explicit advice — stay indoors, windows shut, purifier, N95 mask if you must go out, no cooking smoke/incense indoors. AQI 151–300 gives a short-outdoor-time warning.
- Advice re-runs automatically when the plan or sensitive-group picker changes.

## v6 (30 Nov 2026) — daily use, made for real life
- **"Today at a glance" box** on the home page — best hour to go out, worst hour, one-line tip — computed from the live 24h PM2.5 data (`bestWorstHour()` + `dayTip()` in aqi.js, both unit-tested).
- **Remembers your city:** the last city you checked is saved in the browser and opens automatically next time — no typing every morning.
- **Testing now 39 unit tests** (was 33): new tests for the daily summary and day tips, in Node (`npm test`) and in the browser (`tests.html`, 14 checks).
- New demo video (v6) shows the multi-page site, world search and daily summary.
- Free domain added: saaf-hawa.vercel.app (also live on the stable Vercel URL).

## v5 (30 Nov 2026) — fixes from the Attempt 1 AI evaluation
- **Testing (was 0):** `tests/test-aqi.js` — 33 unit tests for the AQI bands, sensitive-group thresholds, advice per plan and city sorting. Run with `npm test`. `tests.html` runs the same checks in the browser.
- **Accessibility (was 45):** landmarks (`header`/`main`/`footer`), skip link, `aria-live` result regions, labelled AQI scale, and darker text colors that pass contrast on white (bright colors stay only on bars/markers).
- **Code quality (was 63):** split into modules — `aqi.js` (pure logic, no DOM), `app.js` (UI + network), `style.css`, `index.html` (structure only).
- **Efficiency (was 60):** photos are now separate files (`img/hero.jpg`, `img/park.jpg`) instead of base64 inside the page — `index.html` went from 676 KB to ~4 KB; the park photo lazy-loads.

## Project structure (multi-page site — every page helps in day-to-day life)
```
index.html      home: live AQI for any city in the world + comparison + advice
routine.html    daily routine: best hour to go out, windows, commute, kids' play
health.html     health tips: asthma, kids, elderly, pregnancy, indoor air, masks
style.css       all styling
aqi.js          pure logic: band(), thresholds(), planTips(), sortCities(), bestWorstHour(), dayTip()
app.js          DOM + live data (Open-Meteo Air Quality + Geocoding APIs)
img/            hero.jpg (1100×608), park.jpg (900×675) — Wikimedia Commons, CC BY-SA
tests/          test-aqi.js — Node unit tests (npm test)
tests.html      same tests, runnable in the browser
```

## Run it
No build step, no API key. Serve the folder (e.g. `python3 -m http.server`) and open `index.html`, or open the file directly — but the live API calls need internet. Tests: `npm test`.

## Data
Live air data: Open-Meteo Air Quality API (Copernicus CAMS, CC BY 4.0), no API key. Geocoding: Open-Meteo Geocoding API (worldwide city search). No generative-AI API runs at runtime — advice is a deterministic mapping from live AQI bands to the chosen plan and sensitive group. Built with AI assistance from Muse (Meta's AI assistant).

Photos: City of London skyline & Downhills Park, London — Wikimedia Commons (CC BY-SA).
