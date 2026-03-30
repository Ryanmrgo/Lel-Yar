# Lelya (Agri-Tech) Project Documentation

## 1) Product Summary

**Product Name:** Lel_Yar

**Target Users:** Smallholder farmers in rural Myanmar

**Primary Goal:** Deliver a climate-resilient farming assistant with reliable operation in low-connectivity scenarios.

### Core Principles

- Privacy by design: Collect only required user data and provide clear account/data deletion.
- Offline-first behavior: App remains useful even when network is weak or unavailable.
- Inclusive UX: Burmese-friendly text, clear labels, simple navigation, and accessibility-first interaction patterns.

## 2) Final Tech Direction (Web React)

This project is implemented as a **React web application** (not React Native), and **does not use Vite**.

### Frontend

- React + TypeScript
- React Router for navigation
- Zustand for global UI/session state
- Local persistence via browser storage (IndexedDB recommended)
- UI components under `src/app/components`

### Backend-as-a-Service

- Supabase Auth (phone OTP, session handling)
- Supabase Postgres (application data)
- Supabase Storage (chat images, optional profile assets)
- Supabase Row Level Security (RLS) for privacy and tenant isolation

### AI Integration

- FastAPI service acts as secure middleware for LLM interactions.
- Frontend sends user prompts/media metadata to FastAPI endpoint.
- FastAPI validates user/session context and calls external model providers.

## 3) High-Level Architecture

## Client Layer (React)

- Renders UI pages and tab-like navigation experience.
- Maintains local cache for market/weather/last sessions.
- Calls Supabase directly for auth and database operations.
- Calls FastAPI for AI responses.

## Supabase Layer

- Auth: OTP login/signup and JWT session issuance.
- Postgres tables for users, market prices, weather cache.
- Storage buckets for uploaded chat images.
- RLS policies enforce per-user access rules.

## AI Service Layer (FastAPI)

- Endpoint accepts chat requests from authenticated clients.
- Optional image pre-processing and prompt normalization.
- Calls provider API (OpenAI/Gemini).
- Returns model response in farmer-friendly format.

## 4) UI Flow (Web)

## Auth Flow

1. **Login/Sign Up Screen**
   - User enters phone number.
   - User chooses login or sign-up path.
2. **OTP Verification Screen**
   - OTP sent via Supabase phone auth.
   - User submits code.
3. **Password/Profile Setup (first-time users)**
   - Create password (if required by product policy).
   - Complete profile: name, age range, region, gender.
4. **Route to Main App**
   - On valid session, redirect to main app area.

## Main App Flow (Tab-style)

1. **Home**
   - Weather alert summary
   - Market ticker summary
   - Quick action button to AI chat
2. **Weather**
   - 7-day forecast from local cache
   - Background refresh when online
3. **Market**
   - Price trends by crop/region
   - Cached data shown first, refreshed when online
4. **AI Chat**
   - Text input + image upload
   - Typing/loading state while waiting for response
5. **Profile**
   - Language preference
   - About section
   - Delete account and personal data actions

## Navigation Rules

- Auth routes are isolated from main app routes.
- Unauthenticated users cannot access main routes.
- Session expiry triggers redirect back to auth flow.

## 5) Backend Flow (Supabase + FastAPI)

## A) Authentication Flow

1. Frontend calls Supabase auth API for phone OTP send.
2. User submits OTP.
3. Frontend verifies OTP with Supabase.
4. Supabase returns session tokens.
5. Frontend stores session securely and initializes user context.

## B) Profile/Data Bootstrap Flow

1. On first login, frontend checks `users` table record.
2. If missing profile details, route user to profile setup.
3. Save profile to `users`.
4. Complete onboarding and route to Home.

## C) Market + Weather Data Flow

1. Frontend attempts to read local cache first.
2. If online, fetch latest records from Supabase tables.
3. Merge/update cache in IndexedDB.
4. UI re-renders with newest synchronized data.
5. If offline, continue rendering cached values only.

## D) AI Chat Flow

1. User sends text/image message.
2. Frontend shows typing indicator immediately.
3. Frontend sends request to FastAPI endpoint.
4. FastAPI validates auth/session context.
5. FastAPI requests model response from provider.
6. FastAPI returns final answer.
7. Frontend hides typing indicator and renders assistant response.

## E) Account Deletion Flow

1. User confirms deletion in Profile.
2. Frontend calls secure backend/supabase function.
3. User-linked records and storage files are deleted/anonymized.
4. Supabase auth user is removed.
5. Local cache/session are cleared and user is logged out.

## 6) Data Model (Supabase PostgreSQL)

## `users`

- `id` UUID (primary key, linked to auth user)
- `phone` text
- `name` text
- `age_range` text
- `region` text
- `created_at` timestamptz

## `market_prices`

- `id` bigint/uuid (primary key)
- `crop_name` text
- `price` numeric
- `date` date
- `region` text

## `weather_cache`

- `id` bigint/uuid (primary key)
- `region` text
- `forecast_data` jsonb
- `updated_at` timestamptz

## Suggested Extra Tables

- `chat_messages` (optional persistence of prompts/responses)
- `sync_log` (optional diagnostics for offline synchronization)

## 7) Security and Privacy Controls

- Enable RLS on all application tables.
- Use policy rules scoped to authenticated users and allowed regions.
- Minimize PII and avoid collecting unnecessary fields.
- Use server-side function for destructive operations (account deletion).
- Keep service-role keys only on trusted backend (never in browser code).

## 8) Non-Functional Requirements

- Fast first render from local cache.
- Graceful behavior for unstable networks.
- Burmese-capable typography and spacing in UI.
- Clear loading/empty/error states for every data panel.
- Audit-friendly event logs for sync and account deletion actions.

## 9) Folder and Module Suggestions

- `src/app/routes.ts` - route guards and route tree
- `src/app/contexts/` - auth/language/global providers
- `src/lib/supabaseClient.ts` - supabase client singleton
- `src/lib/api/chatApi.ts` - FastAPI chat requests
- `src/lib/data/sync.ts` - offline sync logic
- `src/lib/data/cache.ts` - IndexedDB helpers
- `src/app/components/` - UI components

## 10) Delivery Checklist

- [ ] Auth flow complete (phone OTP + session restore)
- [ ] Profile onboarding complete
- [ ] Home/Weather/Market screens powered by cache + sync
- [ ] AI chat typing/loading state complete
- [ ] Profile settings + delete account flow complete
- [ ] Supabase RLS and privacy policies verified
- [ ] Basic monitoring/logging for sync and API failures

## 11) Implementation Notes for Current Project

- Keep this project as standard React web app.
- Keep non-Vite tooling for dev/build scripts.
- Use Supabase as primary BaaS for auth/data/storage.
- Keep FastAPI as AI middleware to avoid exposing model-provider secrets.
