# Backend And Market Process

## Scope

This process document covers:
- Backend weather, chat, and market prediction endpoints.
- One-off Google Sheet market seeding into Supabase.
- Frontend market dashboard with crop slider and dual lines.

## 1) Backend APIs Implemented

File: `backend/server.js`

### Health
- `GET /api/health`

### Weather Forecast
- `GET /api/weather?lat=<number>&lon=<number>`
- Pulls 7-day forecast from OpenWeatherMap One Call API.
- Response fields:
  - `temp_high_c`
  - `temp_low_c`
  - `humidity_pct`
  - `rain_probability`

### Chatbot
- `POST /api/chat`
- Request: `{ message, language }`
- Behavior:
  - Uses OpenAI if `OPENAI_API_KEY` is configured.
  - Falls back to local heuristic advice if no key is present.

### Market History
- `GET /api/market/history?crop_name=<name>&limit=120`
- Reads historical values from Supabase `market_prices`.

### Crop List
 - Uses backend in-memory cache (TTL controlled by `MARKET_CACHE_TTL_MS`).

### Price Prediction
 - Uses backend in-memory cache by `crop_name+limit` (TTL controlled by `MARKET_CACHE_TTL_MS`).
- Returns 7-day prediction array from hosted model service logic.

 - Fallback crop list when crop API is unreachable.
 - Crop search input.
 - Slider pagination for large crop lists.
- `backend/services/weatherService.js`
- `backend/services/chatService.js`
- `backend/services/marketService.js`
- `backend/services/supabaseAdmin.js`

Model behavior in this phase:
- Price prediction uses trend + seasonal baseline from historical data.
- Designed as a replaceable adapter for your custom ML model.

## 3) Market Seeding Script

File: `scripts/seedMarketFromSheet.js`

Data source:
- Google sheet CSV export URL from provided sheet.

Command:
- `npm run seed:market`

Features:
- Downloads CSV
- Normalizes header names
- Parses rows into `market_prices`
- Inserts in batches
- Optional full clear via `SEED_MARKET_CLEAR_EXISTING=true`

## 4) Frontend Market Dashboard

File: `src/app/components/MarketAnalytics.tsx`

Implemented behavior:
- Crop slider/carousel with selectable crops from database (not hardcoded).
- On crop change, triggers two requests:
  - crop list bootstrap: `/api/market/crops`
  - historical: `/api/market/history`
  - predicted: `/api/market/predict`
- Line chart with:
  - solid green line: Historical Data
  - dashed orange line: AI Predicted Price
- Includes legend and loading state.

## 5) Runbook

1. Install deps:
- `npm install`

2. Start backend:
- `npm run backend:dev`

3. Start frontend:
- `npm run dev`

4. Seed market data once:
- `npm run seed:market`

## 6) Environment Variables

Required backend vars:
- `PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENWEATHERMAP_API_KEY` (for weather)

Optional backend vars:
- `OPENAI_API_KEY` (for chat LLM)
- `OPENAI_MODEL`
- `BACKEND_PORT`

Frontend vars:
- `PUBLIC_BACKEND_BASE_URL`
- `PUBLIC_SUPABASE_URL`
- `PUBLIC_SUPABASE_ANON_KEY`

## 7) Next Upgrade Path

- Replace prediction service in `marketService.js` with your real model runtime.
- Replace chat service fallback with your in-app model runner if required.
- Add caching and rate-limit middleware for weather endpoint.
- Add API auth middleware for non-public backend endpoints.
