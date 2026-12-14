# WeatherSense — Implementation Checklist

> Live status file. Updated after every meaningful task.
> `[ ]` not started · `[x]` completed

## Phase 0 — Discovery & Setup

- [x] Inspect workspace and existing tooling (Node 24 / npm 11)
- [x] Scaffold Vite + React application
- [x] Install dependencies (Tailwind CSS v4, React Router, Leaflet / React Leaflet, Recharts, Lucide, Axios)
- [x] Configure Vite, path alias, environment files
- [x] Define design system tokens and global styles

## Phase 1 — Architecture & Data Layer

- [x] Application configuration module (`src/config/appConfig.js`)
- [x] Centralized endpoint registry (`src/api/endpoints.js`)
- [x] Axios client with timeout + normalized error handling
- [x] Response adapters (tolerant to snake_case / camelCase backend payloads)
- [x] API service modules: weather, forecast, historical, alerts, monitoring
- [x] Mock data provider for 20 US cities
- [x] Mock/real switch via `VITE_USE_MOCK_DATA`
- [x] Shared utilities (temperature scale, formatting, chart palette)
- [x] Hooks (`useAsync`, `useLocalStorageState`, `useNow`, `useClickOutside`)
- [x] Contexts (Preferences: theme/units/refresh; AppData: cities/readings/alerts)

## Phase 2 — Layout & Navigation

- [x] Design tokens: dark + light themes, typography, card/border system
- [x] Sidebar with collapse, mobile drawer, active route state
- [x] Topbar: page title, global city search, last-updated indicator, notifications, profile, theme toggle
- [x] Dashboard layout shell + demo-data notice
- [x] Router with all required routes + 404

## Phase 3 — Overview Dashboard

- [x] Weather summary cards (6 metrics)
- [x] Interactive USA weather map with temperature markers, popups, legend, zoom
- [x] Selected-city detail card bound to map interaction
- [x] Temperature overview chart across 20 cities
- [x] Weather conditions distribution chart
- [x] Recent weather alerts panel

## Phase 4 — Map, Forecast, Historical

- [x] Dedicated Weather Map page: filters (temperature range, condition), city search, detail panel
- [x] Forecast page: city selector, current conditions, 1–3h predictions, confidence, actual vs predicted chart
- [x] Historical page: city + range selectors, temperature/humidity/wind charts, conditions timeline, summary stats

## Phase 5 — Alerts & Monitoring

- [x] Alerts page: severity/status/city filters, active alerts, empty states
- [x] System Monitoring: Kafka, Spark, Bloom Filter, ML sections + pipeline status
- [x] Monitoring charts (throughput, records, FPR gauge, lookup split)

## Phase 6 — Settings & Integration Docs

- [x] Settings page (theme, units, default city, refresh interval, data source info, reset)
- [x] `.env.example` and README with FastAPI integration contract
- [x] API contract documentation for the backend team

## Phase 7 — Verification

- [x] `npm run build` passes with no warnings/errors
- [x] Lint passes
- [x] Dev server smoke test — every route renders without console errors
- [x] Responsive review (mobile / tablet / desktop)
- [x] Final checklist + summary

## Verification log

- `npm run lint` — clean (oxlint, 0 warnings).
- `npm run build` — clean (Vite 8 / rolldown, no chunk-size warnings).
- Route smoke test at 1440 px: `/`, `/map`, `/forecast`, `/historical`, `/alerts`, `/monitoring`, `/settings`, unknown path — all render, zero console errors.
- Interaction test: theme + unit persistence, global search → forecast deep link, map marker selection, map page in-place search (fly-to zoom 6), temperature-range filter, alert severity filters/reset, historical 24h → 30d, settings reset, sidebar collapse, mobile drawer + scroll lock, mobile search.
- CARTO raster tiles return 200 with `VITE_CARTO_API_KEY`; 12/12 visible tiles loaded on Overview at zoom 4.
- Responsive screenshots checked at 390, 834, 1024, 1440 px.
