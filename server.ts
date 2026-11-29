import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, "data");
const ROUTINES_FILE = path.join(DATA_DIR, "community-routines.json");

interface GroundingSource {
  title: string;
  url: string;
}

interface CommunityRoutineRecord {
  id: string;
  title: string;
  authorName: string;
  neighborhood: string;
  city: string;
  category: "Commute Swaps" | "Indoor Filtration" | "Clean Heating & Cooking" | "School & Family";
  smogSuitability: "Good" | "Moderate" | "Sensitive" | "Unhealthy" | "Severe";
  summary: string;
  steps: string[];
  indoorHack: string;
  sustainableSwap: string;
  whyItWorks: string;
  weeklyCo2SavedKg: number;
  exposureDropPct: number;
  adoptions: number;
  createdAt: string;
}

const SEED_ROUTINES: CommunityRoutineRecord[] = [
  {
    id: "seed-delhi-cr-box",
    title: "Bedroom Clean-Air Sanctuary with DIY MERV-13 Cube",
    authorName: "Rohan Verma",
    neighborhood: "Hauz Khas",
    city: "Delhi",
    category: "Indoor Filtration",
    smogSuitability: "Severe",
    summary:
      "Seal one primary sleeping room with silicone weatherstripping and run a four-filter Corsi-Rosenthal box overnight to give lungs 9 hours of clean recovery air.",
    steps: [
      "Apply silicone foam tape along window sashes and place a weighted draft stopper under the bedroom door",
      "Run the DIY 4x MERV-13 cube on speed 2 from 9:00 PM through 7:00 AM",
      "Keep bedroom door closed when outdoor AQI crosses 250; damp-mop hard floors daily instead of dry sweeping"
    ],
    indoorHack:
      "A 4-sided 20x20 MERV-13 box fan delivers ~450 CFM CADR at a fraction of commercial HEPA cost, achieving 5+ air changes per hour in a 220 sq ft room.",
    sustainableSwap:
      "Replaces burning agarbatti, dhoop, or mosquito coils indoors and extends filter lifespan by sealing leaky window frames.",
    whyItWorks:
      "Even when Delhi PM2.5 exceeds 180 ug/m3, maintaining 5 air changes per hour inside a sealed bedroom keeps indoor PM2.5 below 20 ug/m3, lowering overnight respiratory inflammation.",
    weeklyCo2SavedKg: 4.8,
    exposureDropPct: 74,
    adoptions: 418,
    createdAt: "2026-11-20T19:30:00.000Z"
  },
  {
    id: "seed-gurugram-metro-pod",
    title: "Rapid Metro + E-Rickshaw Loop & Zero-Idle School Dropoff",
    authorName: "Ananya & DLF Parents Group",
    neighborhood: "DLF Phase IV",
    city: "Gurugram",
    category: "School & Family",
    smogSuitability: "Severe",
    summary:
      "Families shift solo car school runs and office commutes to shared e-rickshaws + Delhi/Rapid Metro while enforcing strict zero-idling outside school gates.",
    steps: [
      "Coordinate 3-family walking/e-rickshaw pods for morning school dropoffs before 8:00 AM",
      "Equip commuters with well-fitted N95/KF94 masks whenever PM2.5 rises above 60 ug/m3",
      "Turn off car engines immediately at railway crossings, traffic lights, and pickup lanes"
    ],
    indoorHack:
      "Keep an entryway shoe rack and wipe school bags with a damp cloth on arrival so roadside brake dust stays outside bedrooms.",
    sustainableSwap:
      "Replaces 12 short cold-start petrol/diesel car trips per week with electric metro and shared last-mile transit.",
    whyItWorks:
      "Short urban cold-start trips emit 2–4x more PM2.5 and NOx per kilometer; cutting school-gate idling directly lowers peak morning exposure for children.",
    weeklyCo2SavedKg: 16.4,
    exposureDropPct: 41,
    adoptions: 264,
    createdAt: "2026-11-22T08:15:00.000Z"
  },
  {
    id: "seed-noida-induction-vent",
    title: "Midday Dispersion Airing & Induction Pressure Cooking",
    authorName: "Meera Nair",
    neighborhood: "Sector 62",
    city: "Noida",
    category: "Clean Heating & Cooking",
    smogSuitability: "Unhealthy",
    summary:
      "Restrict apartment cross-ventilation strictly to the 1:30–3:30 PM solar mixing window and shift slow-simmered dals from LPG/PNG flame to induction + electric kettle.",
    steps: [
      "Keep balcony doors shut during morning and post-sunset inversion hours (6–10 AM, 5–11 PM)",
      "Open opposite windows for 10 minutes around 2:00 PM when daytime boundary-layer mixing peaks",
      "Run the kitchen chimney on high and use an electric kettle + induction cooktop for evening meals"
    ],
    indoorHack:
      "Pre-boiling water in an electric kettle and pressure-cooking on induction prevents indoor NO2 and ultrafine aerosol spikes when windows are sealed.",
    sustainableSwap:
      "Eliminates indoor gas combustion nitrogen dioxide while reducing winter household cooking fuel demand by ~24%.",
    whyItWorks:
      "Unvented gas burners spike indoor NO2 past hazardous levels within 15 minutes in closed winter flats; timed midday airing flushes indoor CO2 without pulling evening smog inside.",
    weeklyCo2SavedKg: 11.2,
    exposureDropPct: 48,
    adoptions: 189,
    createdAt: "2026-11-23T13:10:00.000Z"
  },
  {
    id: "seed-lucknow-damp-mop",
    title: "Damp Microfiber Dust Lock & Zero Dry-Sweeping Protocol",
    authorName: "Arjun & Kavita Mishra",
    neighborhood: "Gomti Nagar",
    city: "Lucknow",
    category: "Indoor Filtration",
    smogSuitability: "Unhealthy",
    summary:
      "Replace morning dry broom sweeping with damp microfiber mopping and run bedroom HEPA purifiers on a timer 45 minutes before sleep.",
    steps: [
      "Switch from dry jhadu sweeping to damp microfiber mopping at 4:00 PM before evening traffic peaks",
      "Set bedroom air purifiers to high from 8:30–9:30 PM, then drop to quiet sleep mode overnight",
      "Close kitchen and bathroom exhaust louvers when fans are off to stop outdoor haze backdrafts"
    ],
    indoorHack:
      "Maintain 40–50% indoor humidity using a bowl of water or clean cool-mist humidifier so suspended winter dust settles faster for mopping.",
    sustainableSwap:
      "Avoids resuspending heavy road dust and saves energy by running purifiers at targeted high-efficiency windows.",
    whyItWorks:
      "Dry sweeping launches settled PM2.5 and road soot back into breathing height for hours; damp mopping removes up to 90% of settled particulates.",
    weeklyCo2SavedKg: 6.5,
    exposureDropPct: 56,
    adoptions: 231,
    createdAt: "2026-11-25T16:20:00.000Z"
  },
  {
    id: "seed-patna-zero-burn",
    title: "RWA Zero-Leaf-Burning Watch & Clean Evening Warmth",
    authorName: "Vikram Sinha",
    neighborhood: "Kankarbagh",
    city: "Patna",
    category: "Clean Heating & Cooking",
    smogSuitability: "Severe",
    summary:
      "Resident welfare groups replace evening roadside waste/leaf bonfires with municipal mulch collection and insulated indoor room zoning for security staff.",
    steps: [
      "Bag fallen winter leaves for composting instead of evening street burning",
      "Provide guard booths and ground-floor rooms with thermostatic electric oil heaters instead of coal/wood sigris",
      "Seal stairwell gaps and run shared lobby HEPA filtration during GRAP Stage III–IV alerts"
    ],
    indoorHack:
      "Use heavy thermal curtains on north-facing glass windows at dusk to hold indoor warmth without extra combustion.",
    sustainableSwap:
      "Replaces open biomass and coal braziers with clean electric radiant warmth and municipal compost collection.",
    whyItWorks:
      "In calm Gangetic plain winter inversions, a single open leaf or coal brazier fire elevates neighborhood PM2.5 across several blocks for hours.",
    weeklyCo2SavedKg: 19.8,
    exposureDropPct: 63,
    adoptions: 174,
    createdAt: "2026-11-26T18:05:00.000Z"
  },
  {
    id: "seed-mumbai-transit-haze",
    title: "Local Train + Walk Commute & Recirculated AC Transit",
    authorName: "Neha Deshmukh",
    neighborhood: "Bandra West",
    city: "Mumbai",
    category: "Commute Swaps",
    smogSuitability: "Sensitive",
    summary:
      "Swap coastal-haze bumper-to-bumper cab rides for Western Line / Metro commutes paired with a washable N95 mask along active construction corridors.",
    steps: [
      "Shift 4 weekly solo cab/car trips onto Metro or suburban rail outside peak crush hours",
      "Always set vehicle cabin AC to recirculation mode when passing arterial bottlenecks or construction zones",
      "Time outdoor jogs along Bandstand or parks to early afternoon when sea breeze clears coastal haze"
    ],
    indoorHack:
      "Check bedroom window seals facing arterial roads and rinse nasal passages with saline after heavy traffic commutes.",
    sustainableSwap:
      "Cuts 60 km/week of congested stop-and-go fossil driving, avoiding both tailpipe NO2 and brake-wear PM2.5.",
    whyItWorks:
      "Sitting in stagnant coastal traffic exposes passengers to 3–5x higher in-cabin ultrafine particles unless cabin air is set to recirculate.",
    weeklyCo2SavedKg: 15.2,
    exposureDropPct: 35,
    adoptions: 152,
    createdAt: "2026-11-27T09:40:00.000Z"
  }
];

function ensureStore(): CommunityRoutineRecord[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ROUTINES_FILE)) {
    fs.writeFileSync(ROUTINES_FILE, JSON.stringify(SEED_ROUTINES, null, 2), "utf-8");
    return SEED_ROUTINES;
  }
  try {
    const raw = fs.readFileSync(ROUTINES_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const hasLegacySeeds = parsed.some(
        (item: { id?: string }) => item.id === "seed-slc-inversion-pod"
      );
      if (hasLegacySeeds) {
        const userCreated = parsed.filter(
          (item: { id?: string }) => typeof item.id === "string" && item.id.startsWith("comm-")
        );
        const migrated = [...userCreated, ...SEED_ROUTINES];
        fs.writeFileSync(ROUTINES_FILE, JSON.stringify(migrated, null, 2), "utf-8");
        return migrated;
      }
      return parsed;
    }
  } catch {
    // Re-seed if corrupted
  }
  fs.writeFileSync(ROUTINES_FILE, JSON.stringify(SEED_ROUTINES, null, 2), "utf-8");
  return SEED_ROUTINES;
}

function saveStore(routines: CommunityRoutineRecord[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(ROUTINES_FILE, JSON.stringify(routines, null, 2), "utf-8");
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("MISSING_GEMINI_API_KEY");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; code: string; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage.includes("MISSING_GEMINI_API_KEY")) {
    return {
      status: 503,
      code: "MISSING_API_KEY",
      message: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (rawMessage.includes("PERMISSION_DENIED") || rawMessage.includes("API_KEY_INVALID") || rawMessage.includes("403")) {
    return {
      status: 403,
      code: "API_KEY_INVALID",
      message: "The configured Gemini API key was rejected. Please verify your key in Settings > Secrets.",
    };
  }
  if (rawMessage.includes("RESOURCE_EXHAUSTED") || rawMessage.includes("429")) {
    return {
      status: 429,
      code: "RATE_LIMITED",
      message: "Gemini API quota is temporarily exhausted. Please wait a moment or check your billing tier in Settings > Secrets.",
    };
  }
  return {
    status: 502,
    code: "UPSTREAM_AI_ERROR",
    message: `Unable to complete AI request: ${rawMessage}`,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  ensureStore();

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "WinterShield" });
  });

  app.get("/api/community/routines", (_req, res) => {
    const routines = ensureStore();
    res.json({ routines });
  });

  app.post("/api/community/routines", (req, res) => {
    const body = req.body ?? {};
    const title = String(body.title ?? "").trim();
    const authorName = String(body.authorName ?? "").trim() || "Community Member";
    const neighborhood = String(body.neighborhood ?? "").trim() || "Local District";
    const city = String(body.city ?? "").trim();
    const category = String(body.category ?? "").trim();
    const smogSuitability = String(body.smogSuitability ?? "Unhealthy").trim();
    const summary = String(body.summary ?? "").trim();
    const indoorHack = String(body.indoorHack ?? "").trim();
    const sustainableSwap = String(body.sustainableSwap ?? "").trim();
    const whyItWorks = String(body.whyItWorks ?? "").trim();
    const steps: string[] = Array.isArray(body.steps)
      ? body.steps.map((s: unknown) => String(s).trim()).filter(Boolean)
      : [];

    const validCategories = [
      "Commute Swaps",
      "Indoor Filtration",
      "Clean Heating & Cooking",
      "School & Family",
    ];
    const validTiers = ["Good", "Moderate", "Sensitive", "Unhealthy", "Severe"];

    if (!title || !city || !summary || steps.length === 0) {
      res.status(400).json({
        error: "Please provide a routine title, city, summary, and at least one actionable step.",
      });
      return;
    }

    const newRoutine: CommunityRoutineRecord = {
      id: `comm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      authorName,
      neighborhood,
      city,
      category: (validCategories.includes(category)
        ? category
        : "Indoor Filtration") as CommunityRoutineRecord["category"],
      smogSuitability: (validTiers.includes(smogSuitability)
        ? smogSuitability
        : "Unhealthy") as CommunityRoutineRecord["smogSuitability"],
      summary,
      steps: steps.slice(0, 6),
      indoorHack: indoorHack || "Keep doors sealed during peak traffic hours and run indoor HEPA filtration.",
      sustainableSwap: sustainableSwap || "Replaces high-emission winter errands with consolidated low-carbon habits.",
      whyItWorks:
        whyItWorks ||
        "Reducing indoor and neighborhood combustion sources lowers fine particulate (PM2.5) lung load during winter inversions.",
      weeklyCo2SavedKg: Math.max(1, Math.min(100, Number(body.weeklyCo2SavedKg) || 8.5)),
      exposureDropPct: Math.max(5, Math.min(90, Math.round(Number(body.exposureDropPct) || 35))),
      adoptions: 1,
      createdAt: new Date().toISOString(),
    };

    const routines = ensureStore();
    const updated = [newRoutine, ...routines];
    saveStore(updated);
    res.status(201).json({ routine: newRoutine });
  });

  app.post("/api/community/adopt/:id", (req, res) => {
    const { id } = req.params;
    const routines = ensureStore();
    const idx = routines.findIndex((r) => r.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Community routine not found." });
      return;
    }
    routines[idx] = {
      ...routines[idx],
      adoptions: routines[idx].adoptions + 1,
    };
    saveStore(routines);
    res.json({ routine: routines[idx] });
  });

  app.post("/api/air-quality", async (req, res) => {
    const city = String(req.body?.city ?? "").trim();
    if (!city || city.length < 2) {
      res.status(400).json({ error: "Please enter a valid city name." });
      return;
    }

    try {
      const ai = getAiClient();

      // Step 1: Resolve real coordinates via Open-Meteo Geocoding (preferring Indian cities when unambiguous)
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=8&language=en&format=json`;
      const geoResp = await fetch(geoUrl, { signal: AbortSignal.timeout(8000) });
      if (!geoResp.ok) {
        throw new Error(`Geocoding service returned HTTP ${geoResp.status}`);
      }
      const geoData = (await geoResp.json()) as {
        results?: Array<{
          name: string;
          latitude: number;
          longitude: number;
          country_code?: string;
          country?: string;
          admin1?: string;
          population?: number;
        }>;
      };

      const geoResults = Array.isArray(geoData.results) ? geoData.results : [];
      if (geoResults.length === 0) {
        res.status(404).json({
          error: `Could not locate "${city}". Try a major city name such as Delhi, Lucknow, Patna, or Mumbai.`,
        });
        return;
      }

      const hasExplicitQualifier = city.includes(",");
      const indianMatches = geoResults.filter((r) => r.country_code === "IN");
      const chosenGeo =
        !hasExplicitQualifier && indianMatches.length > 0
          ? [...indianMatches].sort((a, b) => (b.population ?? 0) - (a.population ?? 0))[0]
          : geoResults[0];

      // Step 2: Fetch real-time + 7-day historical air quality telemetry from Open-Meteo
      const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${chosenGeo.latitude}&longitude=${chosenGeo.longitude}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide&hourly=us_aqi,pm2_5&past_days=6&forecast_days=1&timezone=auto`;
      const aqResp = await fetch(aqUrl, { signal: AbortSignal.timeout(8000) });
      if (!aqResp.ok) {
        throw new Error(`Air quality telemetry service returned HTTP ${aqResp.status}`);
      }
      const aqData = (await aqResp.json()) as {
        current?: {
          time?: string;
          us_aqi?: number;
          pm2_5?: number;
          pm10?: number;
          nitrogen_dioxide?: number;
        };
        hourly?: {
          time?: string[];
          us_aqi?: Array<number | null>;
          pm2_5?: Array<number | null>;
        };
      };

      const currentAqi = Math.max(0, Math.round(Number(aqData.current?.us_aqi ?? 0)));
      const currentPm25 = Math.max(0, Number((Number(aqData.current?.pm2_5 ?? 0)).toFixed(1)));
      const currentPm10 = Math.max(0, Number((Number(aqData.current?.pm10 ?? 0)).toFixed(1)));
      const currentNo2 = Math.max(0, Number((Number(aqData.current?.nitrogen_dioxide ?? 0)).toFixed(1)));

      const aqiTier: "Good" | "Moderate" | "Sensitive" | "Unhealthy" | "Severe" =
        currentAqi <= 50
          ? "Good"
          : currentAqi <= 100
          ? "Moderate"
          : currentAqi <= 150
          ? "Sensitive"
          : currentAqi <= 200
          ? "Unhealthy"
          : "Severe";

      const ratios = [
        { name: "PM2.5", score: currentPm25 / 15 },
        { name: "PM10", score: currentPm10 / 45 },
        { name: "NO2", score: currentNo2 / 25 },
      ].sort((a, b) => b.score - a.score);
      const primaryPollutant = ratios[0]?.name || "PM2.5";

      // Aggregate real hourly history into 7 daily points ending at current date
      const times = aqData.hourly?.time ?? [];
      const hourlyAqi = aqData.hourly?.us_aqi ?? [];
      const hourlyPm = aqData.hourly?.pm2_5 ?? [];
      const currentIsoTime = aqData.current?.time ?? "";
      const currentDateKey = currentIsoTime ? currentIsoTime.slice(0, 10) : "";

      const dailyMap = new Map<string, { aqis: number[]; pms: number[] }>();
      const daytimeHourlyPm = new Map<number, number[]>();

      for (let i = 0; i < times.length; i++) {
        const t = times[i];
        if (!t) continue;
        // Skip future forecast hours beyond current timestamp
        if (currentIsoTime && t > currentIsoTime) continue;

        const dateKey = t.slice(0, 10);
        const hourNum = Number(t.slice(11, 13));
        const aVal = hourlyAqi[i];
        const pVal = hourlyPm[i];

        if (typeof aVal === "number" && Number.isFinite(aVal) && typeof pVal === "number" && Number.isFinite(pVal)) {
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

      const history7d = sortedDays.map(([dateKey, vals], idx) => {
        const isLast = idx === sortedDays.length - 1 || dateKey === currentDateKey;
        const avgAqi = Math.round(vals.aqis.reduce((s, v) => s + v, 0) / vals.aqis.length);
        const avgPm = Number((vals.pms.reduce((s, v) => s + v, 0) / vals.pms.length).toFixed(1));
        const dt = new Date(`${dateKey}T12:00:00Z`);
        const formatted = dt.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
        return {
          dayLabel: isLast ? "Today" : formatted,
          aqi: isLast ? currentAqi : avgAqi,
          pm25UgM3: isLast ? currentPm25 : avgPm,
        };
      });

      // Compute cleanest 2-hour daytime airing window from real diurnal curve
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
      const fmtHour = (hr: number) => {
        const suffix = hr >= 12 ? "PM" : "AM";
        const h12 = hr % 12 === 0 ? 12 : hr % 12;
        return `${h12}:00 ${suffix}`;
      };
      const bestVentilationWindow = `${fmtHour(bestStartHour)} – ${fmtHour(bestStartHour + 2)}`;

      const regionLabel = [chosenGeo.admin1, chosenGeo.country].filter(Boolean).join(", ");

      // Step 3: Enrich with Gemini + Google Search grounding anchored strictly to the real measured telemetry
      const searchResponse = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `For ${chosenGeo.name} (${regionLabel}), real-time Open-Meteo measurements right now show US AQI ${currentAqi} (${aqiTier}), PM2.5 ${currentPm25} ug/m3, PM10 ${currentPm10} ug/m3, and NO2 ${currentNo2} ug/m3. Look up current local winter smog drivers, CPCB/weather inversion context, and practical family guidance for ${chosenGeo.name}.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const groundedNotes = (searchResponse.text ?? "").trim();
      const rawChunks = searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const seenUrls = new Set<string>();
      const groundingSources: GroundingSource[] = [
        {
          title: "Open-Meteo Real-Time Air Quality",
          url: "https://open-meteo.com/en/docs/air-quality-api",
        },
      ];
      seenUrls.add("https://open-meteo.com/en/docs/air-quality-api");

      for (const chunk of rawChunks) {
        const uri = chunk.web?.uri;
        const title = chunk.web?.title;
        if (uri && !seenUrls.has(uri)) {
          seenUrls.add(uri);
          groundingSources.push({
            title: title || uri,
            url: uri,
          });
        }
      }

      const narrativeResponse = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Summarize the real measured air quality for ${chosenGeo.name} (${regionLabel}) using these exact figures and local search context:
- Measured US AQI: ${currentAqi} (${aqiTier})
- Measured PM2.5: ${currentPm25} ug/m3, PM10: ${currentPm10} ug/m3, NO2: ${currentNo2} ug/m3
- Cleanest daytime ventilation window from 7-day curve: ${bestVentilationWindow}

Local web context:
${groundedNotes}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              inversionStatus: {
                type: Type.STRING,
                description: "Short 4-8 word summary of atmospheric dispersion or winter inversion state",
              },
              summary: {
                type: Type.STRING,
                description: "2 crisp sentences explaining the current measured air quality and local pollution drivers",
              },
              healthAdvisory: {
                type: Type.STRING,
                description: "1-2 concise sentences of protective guidance for families and sensitive groups",
              },
            },
            required: ["inversionStatus", "summary", "healthAdvisory"],
          },
        },
      });

      const narrative = JSON.parse((narrativeResponse.text ?? "{}").trim());

      res.json({
        report: {
          city: chosenGeo.name,
          countryOrRegion: regionLabel || "India",
          aqi: currentAqi,
          aqiTier,
          pm25UgM3: currentPm25,
          pm10UgM3: currentPm10,
          no2UgM3: currentNo2,
          primaryPollutant,
          inversionStatus: narrative.inversionStatus || "Winter boundary-layer conditions",
          summary:
            narrative.summary ||
            `Current measurements in ${chosenGeo.name} show US AQI ${currentAqi} with PM2.5 at ${currentPm25} ug/m3.`,
          healthAdvisory:
            narrative.healthAdvisory ||
            "Limit heavy outdoor exertion during morning and evening inversion hours and run indoor filtration.",
          bestVentilationWindow,
          fetchedAt: new Date().toISOString(),
          dataSourceLabel: "Live Open-Meteo Telemetry + Web Search",
          groundingSources: groundingSources.slice(0, 5),
          history7d,
        },
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
    }
  });

  app.post("/api/routine/generate", async (req, res) => {
    const { cityReport, profile, adoptedTitles } = req.body ?? {};
    if (!cityReport || !profile) {
      res.status(400).json({ error: "City air report and household profile are required." });
      return;
    }

    try {
      const ai = getAiClient();
      const prompt = `Design a practical, hyper-tailored 5-phase daily winter air quality routine for a family in ${cityReport.city} (${cityReport.countryOrRegion}).

Current Local Conditions:
- AQI: ${cityReport.aqi} (${cityReport.aqiTier}), PM2.5: ${cityReport.pm25UgM3} ug/m3
- Primary pollutant: ${cityReport.primaryPollutant}
- Atmospheric state: ${cityReport.inversionStatus}
- Best ventilation window: ${cityReport.bestVentilationWindow}

Household Profile:
- Household size: ${profile.householdSize} people
- Sensitive members (children, seniors, asthma): ${profile.hasSensitiveMembers ? "Yes" : "No"}
- Primary commute: ${profile.commuteMode}, ${profile.dailyCommuteKm} km/day
- Heating fuel: ${profile.heatingFuel}
- Cooking setup: ${profile.cookingSetup}
- Filtration available: ${profile.filtration}
${Array.isArray(adoptedTitles) && adoptedTitles.length > 0 ? `- Community routines already adopted: ${adoptedTitles.join(", ")}` : ""}

Requirements:
1. Return exactly 5 chronological daily blocks covering: Morning Commute, Midday Ventilation Window, Afternoon School & Errands, Evening Hearth & Cooking, and Nighttime Clean-Air Recovery.
2. Each block must specify a concrete low-emission daily action, a specific indoor air quality hack (adapted to their filtration setup), a sustainable alternative, and a clear, direct cause-and-effect explanation ("whyItMatters") of how that choice cuts PM2.5 inhalation or neighborhood emissions.
3. Provide realistic numeric estimates for pm25ExposureReductionPct (5-45 per block) and co2SavedKg (0.2-5.0 per block).`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "You are an environmental health engineer and urban air quality advisor. Write clear, grounded, practical guidance with realistic numeric estimates and zero filler.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overview: { type: Type.STRING },
              blocks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    timeWindow: { type: Type.STRING },
                    phaseTitle: { type: Type.STRING },
                    lowEmissionAction: { type: Type.STRING },
                    indoorAirHack: { type: Type.STRING },
                    sustainableAlternative: { type: Type.STRING },
                    whyItMatters: { type: Type.STRING },
                    pm25ExposureReductionPct: { type: Type.NUMBER },
                    co2SavedKg: { type: Type.NUMBER },
                  },
                  required: [
                    "id",
                    "timeWindow",
                    "phaseTitle",
                    "lowEmissionAction",
                    "indoorAirHack",
                    "sustainableAlternative",
                    "whyItMatters",
                    "pm25ExposureReductionPct",
                    "co2SavedKg",
                  ],
                },
              },
            },
            required: ["overview", "blocks"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      const blocks = Array.isArray(parsed.blocks) ? parsed.blocks : [];
      const totalDailyCo2SavedKg = Number(
        blocks.reduce((sum: number, b: { co2SavedKg?: number }) => sum + (Number(b.co2SavedKg) || 0), 0).toFixed(1)
      );
      const totalExposureReductionPct = Math.min(
        85,
        Math.round(
          blocks.reduce(
            (sum: number, b: { pm25ExposureReductionPct?: number }) => sum + (Number(b.pm25ExposureReductionPct) || 0) * 0.45,
            0
          )
        )
      );

      res.json({
        plan: {
          city: cityReport.city,
          generatedAt: new Date().toISOString(),
          overview: parsed.overview || "Tailored daily plan to minimize winter smog exposure and emissions.",
          blocks,
          totalDailyCo2SavedKg,
          totalExposureReductionPct,
        },
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
    }
  });

  app.post("/api/impact/explain", async (req, res) => {
    const { cityReport, summary, input } = req.body ?? {};
    if (!summary || !input) {
      res.status(400).json({ error: "Impact calculation summary is required." });
      return;
    }

    try {
      const ai = getAiClient();
      const cityLabel = cityReport ? `${cityReport.city} (AQI ${cityReport.aqi}, PM2.5 ${cityReport.pm25UgM3} ug/m3)` : "an urban winter smog zone";

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `A family of ${input.householdSize} in ${cityLabel} configured these weekly low-emission & indoor protection choices:
- Car trips replaced: ${input.carTripsReplacedPerWeek} trips/week (${input.avgTripDistanceKm} km avg)
- Engine idling eliminated: ${input.idleMinutesEliminatedPerDay} min/day
- Induction cooking + range hood exhaust: ${input.useInductionAndExhaust ? "Enabled" : "Not enabled"}
- Window sealing + indoor HEPA/CR-box filtration: ${input.sealDraftsAndFilterHours} hrs/day
- Midday inversion-break outdoor window: ${input.shiftOutdoorExerciseToMidday ? "Enabled" : "Not enabled"}

Calculated Direct Results:
- Weekly CO2e avoided: ${summary.weeklyCo2SavedKg} kg (${summary.seasonCo2SavedKg} kg over a 12-week winter)
- Fine particulates (PM2.5) emission prevented: ${summary.weeklyPm25EmittedAvoidedG} g/week
- NOx prevented: ${summary.weeklyNoxAvoidedG} g/week
- Indoor PM2.5 exposure reduction: ${summary.indoorExposureDropPct}%
- Clean-air recovery hours gained: ${summary.cleanAirHoursGainedPerWeek} hrs/week

Explain clearly in structured JSON:
1. headline: 1 crisp sentence summarizing their biggest win.
2. healthMechanism: 2 sentences explaining exactly how these choices reduce fine particulate deposition in family lungs during winter inversions.
3. communityRipple: 2 sentences explaining what happens if 100 neighboring households adopt the same mix.
4. nextBestStep: 1 concrete suggestion for their highest-leverage next improvement.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              healthMechanism: { type: Type.STRING },
              communityRipple: { type: Type.STRING },
              nextBestStep: { type: Type.STRING },
            },
            required: ["headline", "healthMechanism", "communityRipple", "nextBestStep"],
          },
        },
      });

      const explanation = JSON.parse((response.text ?? "{}").trim());
      res.json({ explanation });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`WinterShield server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
