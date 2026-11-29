# WinterShield — Urban Air Quality Community Action Hub

WinterShield is a full-stack, GenAI-powered civic assistant designed to help urban families and neighborhoods navigate severe winter smog and particulate pollution—with a primary focus on Indian cities facing seasonal temperature inversions.

---

## 1. Chosen Vertical

**Civic Environmental Health & Community Sustainability (Urban Winter Air Quality)**

Severe winter air pollution across northern and urban India (such as Delhi, Gurugram, Noida, Lucknow, Patna, Kanpur, Mumbai, and Kolkata) exposes households to hazardous concentrations of fine particulate matter ($\text{PM}_{2.5}$, $\text{PM}_{10}$) and combustion gases ($\text{NO}_2$). Most air quality tools stop at displaying a warning number. WinterShield bridges the gap between **real-time atmospheric telemetry** and **practical household & neighborhood action**, helping families:

- Understand live local smog conditions and 7-day pollution trajectories.
- Adopt community-tested low-emission routines and indoor air quality hacks.
- Generate an hour-by-hour daily plan tailored to their city and home setup.
- Quantify the direct personal health protection and emissions avoided by their everyday choices.

---

## 2. Approach and Logic

WinterShield is built around three core design principles:

### A. Hybrid Grounded Telemetry + GenAI Synthesis
Pure LLM responses can hallucinate current AQI numbers, while raw sensor dashboards rarely explain *what to do*. WinterShield separates measurement from reasoning:
1. **Live Telemetry First**: Every city query fetches real coordinates and real-time/7-day hourly pollutant measurements (`us_aqi`, `pm2_5`, `pm10`, `nitrogen_dioxide`) from the **Open-Meteo Geocoding & Air Quality APIs**.
2. **Deterministic Curve Analysis**: The backend aggregates the 7-day hourly data into daily historical AQI points, identifies the dominant pollutant relative to WHO 24-hour guidelines, and scans the diurnal curve (10:00–16:00) to locate the cleanest 2-hour daytime ventilation window.
3. **AI Context & Action Planning**: Exact measured figures are passed to **Gemini (`gemini-4-hydrogen`)** with **Google Search grounding** to summarize local smog drivers and family advisories, and to synthesize structured 5-phase daily routines tailored to household constraints.

### B. Deterministic Impact Math Paired with Plain-Language Explanation
In the **Direct Impact & Emission Calculator**, habit toggles and sliders compute exact emission and exposure reductions instantaneously on the client using transparent, inspectable factors rather than waiting on LLM round-trips:
- **Short Car Trips Replaced**: Accounts for cold-start tailpipe $\text{CO}_2\text{e}$ (~0.245 kg/km), $\text{PM}_{2.5}$ (~0.085 g/km including brake/tire wear), and $\text{NO}_x$ (~0.38 g/km).
- **Idling Eliminated**: Estimates avoided concentrated driveway/school-zone exhaust (~0.042 kg $\text{CO}_2$/min, ~0.015 g $\text{PM}_{2.5}$/min, ~0.16 g $\text{NO}_x$/min).
- **Clean Cooking & Exhaust**: Models indoor $\text{NO}_2$ and cooking aerosol elimination from shifting gas flames to induction/electric cooking with vented range hoods.
- **Indoor Filtration & Timing**: Combines mechanical filtration hours (True HEPA / DIY MERV-13 Corsi-Rosenthal cube) and midday inversion-break scheduling using diminishing-returns compounding so total indoor $\text{PM}_{2.5}$ reduction stays physically realistic (capped below 88%).

Gemini then optionally translates these exact calculated metrics into a personalized health mechanism summary and neighborhood scaling estimate.

### C. Zero-Friction Community Action Hub
Instead of gating neighborhood action behind user registration, WinterShield ships with pre-seeded Indian city playbooks persisted in a lightweight server-side store (`data/community-routines.json`). Households can filter by category, adopt routines directly into their personal planner (incrementing community adoption counts), and publish new neighborhood routines.

---

## 3. How the Solution Works

### Architecture Overview
- **Frontend (`React 19`, `TypeScript`, `Tailwind CSS v4`, `Recharts`, `Lucide Icons`)**:
  - **CityBanner**: Displays live US AQI, $\text{PM}_{2.5}$, $\text{PM}_{10}/\text{NO}_2$, dominant pollutant, cleanest airing window, verified web/data source links, quick Indian city presets, and an interactive **Recharts** 7-day historical AQI trend chart with a sensitive-group threshold line at AQI 100.
  - **CommunityHubView**: Collective impact KPI strip, category/keyword filtering, sorting by adoption or recency, one-click **Adopt to My Plan**, and a **Share Routine** modal composer.
  - **RoutinePlannerView**: Household profile editor (household size, sensitive members, commute mode & distance, heating fuel, cooking setup, filtration type) persisted in `localStorage`, paired with AI-generated chronological routine blocks (`Morning`, `Midday`, `Afternoon`, `Evening`, `Night`) and checkable completion tracking.
  - **ImpactCalculatorView**: Interactive sliders and switches that compute weekly and 12-week seasonal $\text{CO}_2\text{e}$, $\text{PM}_{2.5}$, $\text{NO}_x$, and indoor exposure drops in real time, plus an on-demand Gemini impact explainer.
  - **IndoorHacksView**: Practical visual guides for setting up a sealed clean-air bedroom sanctuary and building a DIY MERV-13 Corsi-Rosenthal filter cube, plus an interactive **Room Air Changes per Hour (ACH)** calculator targeting $\ge 4.5\text{ ACH}$.

- **Backend (`Express`, `tsx` / Node.js, `@google/genai`)**:
  - `POST /api/air-quality`: Resolves city coordinates (preferring Indian matches when unambiguous), fetches Open-Meteo real-time + 7-day air quality data, computes 7-day trend & ventilation window, and enriches with Gemini + Google Search grounding.
  - `POST /api/routine/generate`: Uses Gemini structured JSON output (`responseSchema`) to build a 5-block daily routine combining low-emission actions, indoor hacks, sustainable swaps, and direct impact explanations.
  - `POST /api/impact/explain`: Explains how the user's calculated calculator choices protect lungs and scale across 100 neighboring households.
  - `GET /api/community/routines`, `POST /api/community/routines`, `POST /api/community/adopt/:id`: Manages persistent neighborhood routines.

### Running Locally
1. Configure `GEMINI_API_KEY` in your environment (or AI Studio Secrets panel).
2. Install dependencies: `npm install`
3. Start development server: `npm run dev` (serves both Express API and Vite frontend on port `3000`).
4. Build for production: `npm run build` and start with `npm start`.

---

## 4. Assumptions Made

1. **US EPA AQI Scale Standardization**: Open-Meteo provides `us_aqi` globally alongside raw $\mu\text{g/m}^3$ concentrations. The app standardizes on the US EPA AQI scale (0–500) and displays raw $\text{PM}_{2.5}$, $\text{PM}_{10}$, and $\text{NO}_2$ ($\mu\text{g/m}^3$) values so figures remain consistent across Indian and international cities.
2. **City-Level Spatial Resolution**: Geocoding resolves to the city's central coordinates (~10–40 km atmospheric grid resolution via Open-Meteo). Hyper-local street-canyon or kerbside micro-hotspots may read higher during rush hour than the city-wide grid value.
3. **Diurnal Ventilation Window Heuristic**: The cleanest daytime airing window is derived from the city's recent 10:00–16:00 $\text{PM}_{2.5}$ curve, assuming typical winter boundary-layer solar mixing peaks in early afternoon.
4. **Representative Emission & Filtration Factors**: Impact Calculator metrics use standard US EPA light-duty cold-start factors, residential indoor combustion studies, and mechanical filtration ACH/infiltration assumptions (~0.72 baseline indoor-to-outdoor infiltration ratio in unsealed winter homes). Actual savings vary by vehicle age, grid electricity mix, and building airtightness.
5. **Winter Season Duration**: Seasonal projections in the Impact Calculator assume a **12-week (84–90 day)** peak winter smog period.
6. **Lightweight Community Persistence**: Community routines are stored in a local JSON file (`data/community-routines.json`) and household preferences in browser `localStorage` to enable immediate participation without an authentication barrier. For multi-instance cloud scaling, this store can be swapped for a managed database.
