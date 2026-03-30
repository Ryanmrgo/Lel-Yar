
  # Agri-Trust Mobile App Design

  This is a code bundle for Agri-Trust Mobile App Design. The original project is available at https://www.figma.com/design/TwJCPaUIFhV2ZWp1BMqMnn/Agri-Trust-Mobile-App-Design.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run start` (or `npm run dev`) to start the development server.

  ## Backend API

  Start backend API server:

  `npm run backend:dev`

  Start FastAPI chat model server (separate process, port 8000):

  `npm run chat:fastapi:dev`

  Implemented endpoints:
  - `GET /api/weather?lat=<lat>&lon=<lon>`
  - `POST /api/chat`
  - `GET /api/market/history?crop_name=<name>&limit=120`
  - `POST /api/market/predict`

  Chat flow:
  - Node API runs on `4000` and keeps all existing backend functionality.
  - FastAPI runs on `8000` and serves embedding-based RAG chat (`sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2`).
  - Node `POST /api/chat` proxies to FastAPI `POST /v1/chat`.

  Responsibility split:
  - Node: weather, market, diagnosis, caching, and API aggregation.
  - FastAPI: chat retrieval, embeddings, and RAG response generation.

  ## Market Data Seeding (Google Sheet -> Supabase)

  One-off seed command:

  `npm run seed:market`

  This downloads CSV from your public Google Sheet and inserts rows into `market_prices`.

    ## Supabase setup

    1. Copy `.env.example` to `.env`.
    2. Set these values in `.env`:
      - `PUBLIC_SUPABASE_URL`
      - `PUBLIC_SUPABASE_ANON_KEY`
      - `PUBLIC_FASTAPI_BASE_URL` (optional for now)
    3. In Supabase dashboard, enable Phone auth under Authentication.
    4. Make sure your SQL schema includes the `profiles` table with:
      - `id` (UUID, references `auth.users(id)`)
      - `phone_number`, `full_name`, `gender`, `age_range`, `region`

    ## Auth flow now connected

    - Login/Signup page sends OTP using Supabase.
    - OTP screen verifies code using Supabase.
    - Signup continues to password setup and profile save to `profiles` table.
    - Main app routes are protected by auth guard.
    - Account page logout signs out from Supabase.

    ## Phase 2 functions

    - Offline sync/cache implemented for `market_prices` and `weather_cache`.
    - AI chat frontend now calls FastAPI `/v1/chat` with typing state.

    Run `PHASE2_DATABASE_MIGRATION.sql` in Supabase SQL Editor if `weather_cache`, `chat_messages`, and `sync_log` tables are not yet present.

    Additional docs:
    - `PROCESS_TRACKER.md`
    - `PHASE2_DATABASE_MIGRATION.sql`
    - `BACKEND_AND_MARKET_PROCESS.md`
  