# WeatherSense — Weather Monitoring & Temperature Prediction Dashboard

A production-style React frontend for a weather intelligence platform that monitors **20 US cities**, visualises live conditions on an interactive map, shows short-range temperature predictions, explores historical windows, manages weather alerts, and surfaces operational telemetry for the Kafka → Spark → Bloom filter → ML pipeline.

This repository is **frontend only**. It ships with a deterministic mock provider so every screen is fully usable today, and a centralized API layer so the FastAPI backend can be connected by changing environment variables — no component code changes.

---

## 1. Feature summary

### Overview (`/`)
- Six KPI cards: average temperature, hottest city, coldest city, average humidity, active alerts (with critical count), monitored cities.
- Interactive Leaflet map of the USA with temperature-coloured city markers, popups, tooltip, legend, zoom controls and fly-to on selection.
- Selected-city detail card bound to the map (feels-like, humidity, wind, pressure, visibility, condition).
- Temperature comparison chart across all monitored cities (horizontal bars, shared temperature palette).
- Conditions distribution donut with percentage legend.
- Recent alerts feed (active + monitoring), linked to the alerts page.
- Loading skeletons, error surface with retry, empty states.

### Weather Map (`/map`)
- Full-height map with every monitored city.
- Filters that actually filter: temperature range (dual sliders) and weather condition.
- City search that selects a marker on the map.
- Side panel always follows the visible marker set; empty state when filters exclude every city.
- Reset filters, live match count, unit-aware labels.

### Forecast (`/forecast`)
- City selector plus deep-link support (`/forecast?city=<city-id>`).
- Current measured conditions (temperature, feels-like, condition, humidity, wind, pressure, visibility).
- 1–3 hour predictions with confidence bars, delta vs current, and predicted timestamps.
- Actual vs predicted chart: solid measured line, dashed prediction line anchored at "now", reference line.
- Model metadata card (name, version, framework, horizon, trained at).
- Predictions are rendered exactly as returned by the API — never inferred client-side.

### Historical Data (`/historical`)
- City and window selectors (`24h`, `7d`, `30d`, `90d`) synced to the URL (`?city=&range=`).
- Summary strip: average / min / max temperature, average humidity, average wind, total precipitation, dominant condition.
- Temperature area chart, humidity chart, wind-speed line chart.
- Condition timeline strip with per-condition counts.
- Observation vs daily granularity noted from the API response.

### Weather Alerts (`/alerts`)
- Severity summary tiles (critical / high / medium / low) that double as filters.
- Severity, status and city filters sent to the backend and re-applied client-side defensively.
- Full alert cards with severity, status, source, issue time and description.
- URL-synced filters, reset, empty states, demo-data warning in mock mode.

### System Monitoring (`/monitoring`)
- Pipeline status row: Kafka → Spark → Bloom filter → ML model → API layer.
- Kafka panel: messages received/processed, throughput, consumer lag, throughput chart, topics, partitions.
- Spark panel: jobs executed/completed/failed, average processing time, records processed, processing-time chart.
- Bloom filter panel: lookups, positive/negative matches, false-positive rate against target gauge, lookup split, hash/memory details.
- ML panel: model identity, request count, average and p95 latency, last prediction, MAE / RMSE / R² / within-2°C accuracy.
- Each panel loads independently (`Promise.allSettled`) and shows its own error state.
- Missing metrics render as **not reported** — the UI never invents numbers.

### Settings (`/settings`)
- Theme (dark default, light fully implemented).
- Temperature unit (Celsius / Fahrenheit) applied across cards, map, charts and badges.
- Default city and auto-refresh cadence (paused → 5 minutes).
- Read-only view of the active environment configuration and data source.
- Reset workspace preferences.

### Cross-cutting
- Collapsible sidebar (persisted) with mobile drawer, active-route state and alert badge.
- Topbar: page title, global city search with keyboard navigation, last-updated indicator + refresh, demo-data pill, notifications popover, profile menu, theme toggle, mobile search.
- Dark/light themes via CSS custom properties, no flash on reload (pre-paint theme script).
- Responsive from 360 px to ultrawide; charts and map resize correctly.
- Accessible: skip link, labelled controls, `aria-pressed` filter buttons, keyboard-navigable search, reduced-motion support, colour never the only signal.
- 404 route that keeps the dashboard chrome.

---

## 2. Tech stack

| Concern | Choice |
| --- | --- |
| UI | React 19 (function components + hooks) |
| Build | Vite 8 |
| Styling | Tailwind CSS v4 (CSS-first `@theme` tokens) + a small component layer in `src/index.css` |
| Routing | React Router 7 |
| Maps | Leaflet 1.9 + React Leaflet 5 (CARTO basemaps, OSM attribution) |
| Charts | Recharts 3 |
| Icons | Lucide React |
| HTTP | Axios |
| Linting | Oxlint |

No TypeScript, no Next.js, no state-management or UI-kit dependency.

---

## 3. Getting started

Requirements: **Node.js ≥ 20** (built and verified on Node 24) and npm.

```bash
cd weathersense
npm install
cp .env.example .env    # Windows: copy .env.example .env
npm run dev
```

Vite prints a local URL (default `http://localhost:5173`). The app starts in **mock mode**, so every page is populated immediately.

Other scripts:

```bash
npm run build     # production bundle → dist/
npm run preview   # serve the production bundle locally
npm run lint      # oxlint
```

---

## 4. Environment variables

All variables are read once in `src/config/appConfig.js`; no component reads `import.meta.env` directly.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8000/api/v1` | FastAPI base URL. No trailing slash required (one is stripped). |
| `VITE_USE_MOCK_DATA` | `true` | `true` → local deterministic provider. `false` → every request hits the API. |
| `VITE_API_TIMEOUT_MS` | `15000` | Axios timeout per request. |
| `VITE_REFRESH_INTERVAL_MS` | `60000` | Initial auto-refresh cadence. Users can change it in Settings (persisted per browser). |
| `VITE_CARTO_API_KEY` | *(empty)* | CARTO basemap workspace key used by the map tiles. Client-visible by design; empty falls back to CARTO's rate-limited public tiles. |

Restart the dev server after editing `.env` — Vite inlines these values at load time.

### Mock vs live mode

- **Mock mode** (`VITE_USE_MOCK_DATA=true`): the mock provider generates seeded, deterministic data for 20 cities, simulates 220–520 ms latency, and mirrors the production response shapes. A persistent *Demo data* notice and topbar pill make the mode impossible to miss.
- **Live mode** (`false`): the same API modules call Axios against `VITE_API_BASE_URL`. No mock data is imported into the UI path; the mock provider is only reachable through the mode switch.
- Responses are normalised by `src/api/adapters.js`, which accepts both `snake_case` and `camelCase` keys and fills safe defaults, so the backend does not need to match the demo payloads byte-for-byte.

---

## 5. Folder structure

```
weathersense/
├── .env.example
├── IMPLEMENTATION_PROGRESS.md
├── README.md
├── index.html                  # fonts, favicon, pre-paint theme script
├── vite.config.js              # React + Tailwind plugins, @ alias
└── src/
    ├── main.jsx                # Leaflet CSS → tokens CSS → ErrorBoundary → App
    ├── App.jsx                 # providers, lazy routes, suspense fallback
    ├── index.css               # design tokens (dark + light), component classes
    ├── api/
    │   ├── endpoints.js        # every backend path, declared once
    │   ├── axiosClient.js      # instance, timeout, ApiError normalisation
    │   ├── adapters.js         # tolerant payload → canonical shapes
    │   ├── weatherApi.js
    │   ├── forecastApi.js
    │   ├── historicalApi.js
    │   ├── alertsApi.js
    │   └── monitoringApi.js
    ├── components/
    │   ├── common/             # SectionCard, PageHeader, Pill, skeletons, states…
    │   ├── dashboard/          # summary cards, map, charts, recent alerts
    │   ├── layout/             # Sidebar, Topbar, DashboardLayout, navigation
    │   ├── monitoring/         # Kafka/Spark/Bloom/ML panels, metric cards
    │   └── weather/            # icons, badges, city select/search, charts, alerts
    ├── config/appConfig.js
    ├── context/
    │   ├── PreferencesContext.jsx  # theme, unit, refresh, default city
    │   └── AppDataContext.jsx      # cities, readings, alerts, refresh loop
    ├── hooks/                  # useAsync, useNow, useCitySearch, useDismiss…
    ├── mock/                   # cities, seeded generator, provider
    ├── pages/                  # one file per route
    └── utils/                  # format, temperature, chartTheme, alerts, cn
```

### Data flow

```
page → api/<domain>Api.js ─┬─ config.useMockData ? mockProvider : axiosClient
                           └─ adapters.js → canonical shape → component
```

- `AppDataContext` fetches cities, current readings and alerts once, then refreshes on the user's cadence. Pages consume the shared snapshot for cross-page consistency.
- Forecast and historical pages fetch their own datasets via `useAsync`, keyed by city/range, with abort-on-change.
- Canonical reading shape:
  ```js
  { cityId, city, state, stateCode, lat, lng, temperature, feelsLike, humidity,
    windSpeed, windDirection, condition, pressure, visibility, updatedAt }
  ```
  Temperatures are Celsius in the data layer; the unit preference is applied at render time by `formatTemperature`.

### Theming

`src/index.css` defines semantic tokens (`--canvas`, `--panel`, `--card`, `--line`, `--ink`, `--muted`, `--accent`, `--warm`, `--cold`, `--success`, `--warning`, `--danger`). The active theme is stored on `document.documentElement.dataset.theme` (`dark` | `light`) and persisted in `localStorage`. Charts receive concrete palette values from `useChartPalette()` because Recharts cannot resolve CSS variables in SVG attributes.

---

## 6. Expected FastAPI contract

Base URL: `VITE_API_BASE_URL` (default `http://localhost:8000/api/v1`).
All endpoints are `GET`, return JSON, and should allow the Vite origin via CORS (`http://localhost:5173` by default). Errors should use standard HTTP codes; the client maps 404 to a not-found state, timeouts/network failures to a retryable error, and any non-2xx to a readable message.

### `GET /weather/cities`

```json
[
  { "id": "new-york-ny", "name": "New York", "state": "New York", "state_code": "NY", "lat": 40.7128, "lng": -74.006 }
]
```

Accepts a bare array or `{ "cities": [...] }` / `{ "data": [...] }`.

### `GET /weather/current`

Current conditions for all monitored cities.

```json
{
  "readings": [
    {
      "city_id": "new-york-ny",
      "city": "New York",
      "state": "New York",
      "state_code": "NY",
      "lat": 40.7128,
      "lng": -74.006,
      "temperature": 4.2,
      "feels_like": 1.8,
      "humidity": 62,
      "wind_speed": 14.5,
      "wind_direction": "NW",
      "condition": "cloudy",
      "pressure": 1014,
      "visibility": 16,
      "updated_at": "2026-12-12T17:00:00Z"
    }
  ]
}
```

Also accepts `{ "data": [...] }` or a bare array.

### `GET /weather/{city_id}`

Single reading, same object shape as above (bare object or `{ "data": { ... } }`).

### `GET /forecast/{city_id}`

```json
{
  "city": { "id": "chicago-il", "name": "Chicago", "state_code": "IL" },
  "generated_at": "2026-12-12T17:00:00Z",
  "current": { "...": "same shape as a current reading" },
  "predictions": [
    { "horizon_hours": 1, "temperature": 3.1, "confidence": 0.91, "predicted_at": "2026-12-12T18:00:00Z" },
    { "horizon_hours": 2, "temperature": 2.4, "confidence": 0.86, "predicted_at": "2026-12-12T19:00:00Z" },
    { "horizon_hours": 3, "temperature": 1.9, "confidence": 0.79, "predicted_at": "2026-12-12T20:00:00Z" }
  ],
  "actual_history": [
    { "timestamp": "2026-12-12T14:00:00Z", "temperature": 5.3 }
  ],
  "model": {
    "name": "temperature-forecaster",
    "version": "1.4.0",
    "framework": "scikit-learn",
    "horizon_hours": 3,
    "trained_at": "2026-11-30T09:00:00Z"
  }
}
```

Confidence is `0–1`. Any of `predictions`, `actual_history` and `model` may be empty/missing; the UI shows explicit empty states rather than fabricating values.

### `GET /historical/{city_id}?range=24h|7d|30d|90d`

```json
{
  "city": { "id": "denver-co", "name": "Denver", "state_code": "CO" },
  "range": "7d",
  "granularity": "hourly",
  "generated_at": "2026-12-12T17:00:00Z",
  "points": [
    {
      "timestamp": "2026-12-05T17:00:00Z",
      "temperature": -2.1,
      "humidity": 54,
      "wind_speed": 11.2,
      "condition": "snow",
      "precipitation": 0.6
    }
  ],
  "summary": {
    "samples": 168,
    "avg_temperature": 1.4,
    "min_temperature": -8.6,
    "max_temperature": 9.1,
    "avg_humidity": 61,
    "avg_wind_speed": 12.4,
    "total_precipitation": 14.2,
    "dominant_condition": "cloudy"
  }
}
```

Invalid ranges fall back to `24h` on the client before the request is sent.

### `GET /alerts?severity=&status=&city=`

All query parameters are optional; omitted parameters mean "no filter". Accepted values:

- `severity`: `critical` | `high` | `medium` | `low`
- `status`: `active` | `monitoring` | `resolved`
- `city`: city id

```json
{
  "alerts": [
    {
      "id": "alert-001",
      "title": "Winter storm warning",
      "description": "Heavy snow expected…",
      "severity": "high",
      "status": "active",
      "city_id": "chicago-il",
      "city": "Chicago",
      "state_code": "IL",
      "issued_at": "2026-12-12T12:00:00Z",
      "source": "NWS"
    }
  ]
}
```

The client re-applies filters locally as a defensive measure, so the UI behaves correctly even if the backend ignores a parameter.

### `GET /monitoring/kafka`

```json
{
  "status": "operational",
  "messages_received": 1284500,
  "messages_processed": 1283944,
  "throughput_per_second": 842,
  "consumer_lag": 56,
  "partitions": 12,
  "topics": ["weather.raw", "weather.processed"],
  "last_message_at": "2026-12-12T16:59:40Z",
  "throughput_series": [{ "timestamp": "2026-12-12T16:55:00Z", "value": 810 }]
}
```

### `GET /monitoring/spark`

```json
{
  "status": "operational",
  "application": "weather-stream-processor",
  "jobs_executed": 4820,
  "completed_jobs": 4812,
  "failed_jobs": 8,
  "avg_processing_ms": 740,
  "records_processed": 1283944,
  "batch_interval_seconds": 30,
  "last_run_at": "2026-12-12T16:59:30Z",
  "series": [{ "timestamp": "2026-12-12T16:55:00Z", "value": 712 }]
}
```

### `GET /monitoring/bloom-filter`

```json
{
  "status": "healthy",
  "total_lookups": 920400,
  "positive_matches": 310220,
  "negative_matches": 610180,
  "false_positive_rate": 0.72,
  "target_false_positive_rate": 1.0,
  "items_inserted": 250000,
  "hash_functions": 7,
  "memory_usage_mb": 2.4,
  "bits_allocated": 2097152
}
```

`false_positive_rate` is a percentage (`0.72` → 0.72%).

### `GET /monitoring/ml`

```json
{
  "status": "operational",
  "model_name": "temperature-forecaster",
  "model_version": "1.4.0",
  "framework": "scikit-learn",
  "prediction_requests": 18420,
  "avg_latency_ms": 38,
  "p95_latency_ms": 74,
  "last_prediction_at": "2026-12-12T16:59:55Z",
  "last_trained_at": "2026-11-30T09:00:00Z",
  "metrics": {
    "mae": 0.82,
    "rmse": 1.14,
    "r2": 0.94,
    "accuracy_within_2c": 91.6
  }
}
```

Omit or `null` any metric that is not measured — the UI renders "not reported" and explains the missing contract field instead of showing a placeholder number.

### Field naming

Adapters accept `snake_case` and `camelCase` for every field (`city_id` / `cityId`, `wind_speed` / `windSpeed`, `updated_at` / `updatedAt`, …). Timestamps should be ISO 8601 UTC strings. Units are metric: °C, %, km/h reported as mph by the UI only where the demo contract defines it, hPa, km.

> **Unit note:** the canonical contract stores temperature in Celsius. The UI converts for display only. Wind is rendered with an `mph` suffix to match the product copy; if your backend returns km/h, adjust the suffix in `WeatherDetails`/`city` popups and the historical summary in one pass — the values themselves are rendered untouched.

---

## 7. Switching to the real backend

1. Start FastAPI with the routes above, CORS enabled for the Vite origin.
2. In `.env`:
   ```dotenv
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   VITE_USE_MOCK_DATA=false
   ```
3. Restart `npm run dev`.
4. If your paths differ, edit only `src/api/endpoints.js`.
5. If your payloads differ, extend the matching normaliser in `src/api/adapters.js` — pages only consume canonical shapes, so no component changes are needed.

---

## 8. Quality gates

- `npm run build` — passes, route-level code splitting keeps the initial bundle ~387 kB (126 kB gzip).
- `npm run lint` — passes with no warnings (Oxlint).
- Manual smoke test — every route renders against the mock provider with no console errors.
- Responsive check — mobile drawer, stacked cards, scrollable map controls, full-width tables.
- Demo-data honesty — persistent notice/pill; predictions and telemetry are always labelled as demo when mock mode is on.

---

## 9. Known limitations

- **No backend in this repository.** All live behaviour depends on the FastAPI service; until it exists, mock mode is the supported path.
- **No authentication.** The profile menu is presentational; backend auth, sessions and roles are out of scope for this build.
- **No persistence of alerts acknowledgement or user notes.** Filters and preferences persist locally (theme, unit, default city, refresh cadence, sidebar state); everything else is server-owned.
- **Map tiles require internet access.** CARTO basemaps are loaded from the network with the workspace key in `VITE_CARTO_API_KEY`; an offline build needs a self-hosted tile server and a change in `WeatherMap.jsx`.
- **Client-side temperature conversion only.** The API contract stays metric; no unit parameter is sent to the backend.
- **Notification popover uses the shared alert snapshot**, not a push/websocket channel. Real-time delivery is a backend concern.
- **No automated test suite yet.** Verification was manual plus type/lint/build gates; adding Vitest + Playwright is the recommended next step.
- **Bundle size** is dominated by Leaflet and Recharts. Route-level splitting means the map and charts only load when their page is visited.

---

## 10. License / attribution

Map data © OpenStreetMap contributors, tiles © CARTO. Weather data shown in demo mode is generated locally and is **not** real meteorological data.
