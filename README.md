# Urban Air Quality Assistant — PromptWars Challenge 06

**Status Fri 27 Nov 2026: v2 ready — v1 was built on Thu 26 Nov but NOT submitted (awaiting the user's approval to deploy + submit).** Submit v2 TODAY (Fri 27 Nov) as the first attempt — that locks the baseline + automated code-quality rating. Then Sat 28 Nov: polish from the rating, Sun 29 Nov: buffer + final link check before the **Sun 29 Nov 2026, 11:59 PM IST** deadline. Hack2skill's email (26 Nov) says 3 attempts total, one per day.

## What v2 adds (27 Nov)
- **City comparison:** Bhubaneswar vs Kolkata vs Delhi, same hour, same data source — cleanest/worst highlighted, with a refresh button.
- **Sensitive groups:** a picker (asthma / young kids / elderly 65+ / pregnant / none). A sensitive group hits the "bad" threshold one AQI band earlier (bad above 50 instead of 100, very bad above 100 instead of 150), and gets its own tip (medicines handy, pick the cleanest hour from the PM2.5 bars).
- **Edge cases:** AQI > 300 (hazardous) now gives explicit advice — stay indoors, windows shut, purifier, N95 mask if you must go out, no cooking smoke/incense indoors. AQI 151–300 gives a short-outdoor-time warning.
- Advice re-runs automatically when the plan or sensitive-group picker changes.

## How the advice is chosen (prompt logic)
1. Read live US AQI for the chosen city (Open-Meteo / CAMS, no key).
2. Map AQI to a band: ≤50 Good, ≤100 Moderate, ≤150 Unhealthy for sensitive groups, ≤200 Unhealthy, ≤300 Very unhealthy, >300 Hazardous.
3. Pick the base tips for the user's plan (run / commute / cooking / kids / sleep) from that band.
4. Adjust for sensitivity (thresholds shift one band earlier) and for the >300 edge case (extra hazardous tips).
5. Always append one low-emission routine (walk/cycle under 2 km, bus/shared rides).

## What v1 does (single file, no build step)
- `index.html` — open it in any browser, it just works.
- Live air data, no API key: Open-Meteo Air Quality API
  (`air-quality-api.open-meteo.com/v1/air-quality`, CAMS data) — verified live on
  26 Nov 2026 ~19:30 IST: Bhubaneswar US AQI 162, PM2.5 112.7 µg/m³.
  City search uses Open-Meteo geocoding (`geocoding-api.open-meteo.com/v1/search`).
- Shows US AQI + European AQI, PM2.5 / PM10 / NO₂ / Ozone, health band, PM2.5 hourly
  bars for the next 24 hours.
- Assistant advice for 5 everyday plans (morning run, commute, cooking, kids playing,
  sleeping) + low-emission routines — the exact themes the challenge email names
  ("low-emission routines and indoor air hacks").

## Submit (45-min sprint — do this TODAY, Fri 27 Nov)
1. Deploy the file: Vercel (user already has a Vercel account — same flow as
   dudantechnology-links) → drag-drop `index.html`, or `vercel deploy`.
   Verify the live link opens and shows a number, not an error.
2. Hack2skill dashboard → Submissions:
   https://hack2skill.com/event/pwvirtual1/dashboard/submissions
   Submit the live link + this repo/README. That locks the first attempt and unlocks the
   automated code-quality rating.
3. Read the rating, note the weakest point — that is exactly what the Sat 28 Nov polish fixes.

## Next (Sat 28 Nov — polish)
- Fix the weakest point from the automated rating.
- Polish UI, tidy README, re-verify the live link, submit final. Keep Sunday 29 Nov as
  buffer — do a final link sanity check before 11:59 PM IST.

## Attribution
Air data © Open-Meteo / Copernicus CAMS (CC BY 4.0), free non-commercial use.
