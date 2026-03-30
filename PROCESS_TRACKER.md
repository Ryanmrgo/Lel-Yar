# Lelya Process Tracker

## Overview

This file tracks what is finished, what was changed in this phase, and what is still pending.

## 1) Authentication Process

Status: Completed

Implemented:
- Phone OTP signup/login
- Email signup
- Email/password login
- Session-based route guards
- Profile onboarding flow connected to Supabase `profiles`

Files:
- `src/app/components/LoginSignUp.tsx`
- `src/app/components/OTPVerification.tsx`
- `src/app/components/CreatePassword.tsx`
- `src/app/components/CreateProfile.tsx`
- `src/app/contexts/AuthContext.tsx`
- `src/app/components/auth/RouteGuards.tsx`

## 2) Offline Sync Process (Market + Weather)

Status: Completed (web version)

Implemented:
- Local cache layer using browser localStorage
- Online sync from Supabase `market_prices` and `weather_cache`
- Offline fallback read from cache
- Dashboard and Market pages now use synced cached data

Files:
- `src/lib/data/offlineSync.ts`
- `src/app/components/Dashboard.tsx`
- `src/app/components/MarketAnalytics.tsx`

Notes:
- If `weather_cache` table does not exist yet, run `PHASE2_DATABASE_MIGRATION.sql`.

## 3) AI Chat API Handler Process

Status: Completed (frontend integration)

Implemented:
- API handler to call FastAPI `/v1/chat`
- Authorization header support using Supabase access token
- Typing/loading indicator while waiting
- Error bubble if backend call fails

Files:
- `src/lib/api/chatApi.ts`
- `src/app/components/AIAdvisorChat.tsx`

Required env:
- `PUBLIC_FASTAPI_BASE_URL` (or `REACT_APP_FASTAPI_BASE_URL`)

## 4) Database Update Process

Status: Script prepared

Prepared migration:
- `PHASE2_DATABASE_MIGRATION.sql`

Adds:
- `weather_cache`
- `chat_messages`
- `sync_log`
- Indexes + RLS + policies

Action required:
- Run the SQL in Supabase SQL Editor.

Additional delta migration (recommended):
- `DB_DELTA_EMAIL_AND_RLS.sql`

Why needed:
- Email signup is now enabled in UI.
- `profiles.phone_number` was originally `NOT NULL`, which can block email-only accounts.
- Existing market/crop read policies were broad; delta scopes reads to `authenticated` users.

## 5) Edge AI Process (Camera + On-device model)

Status: Pending for web

Reason:
- Original requirement targets React Native + TFLite mobile pipeline.
- Current project is React web; direct RN/TFLite integration is not applicable.

Web alternatives (future):
- TensorFlow.js model inference in browser
- ONNX Runtime Web model inference

## 6) Remaining Work Checklist

- [ ] Run `PHASE2_DATABASE_MIGRATION.sql` in Supabase
- [ ] Run `DB_DELTA_EMAIL_AND_RLS.sql` in Supabase
- [ ] Run one-off seed script: `npm run seed:market`
- [ ] Seed `weather_cache` with real region forecast snapshots
- [ ] Connect file upload in chat (`image_url` flow)
- [ ] Implement delete-account backend endpoint and UI confirmation flow
- [ ] Replace baseline predictor in backend with production ML model runtime
- [ ] Add retry/backoff strategy for sync and chat
- [ ] Add integration tests for auth + sync + chat + market APIs
