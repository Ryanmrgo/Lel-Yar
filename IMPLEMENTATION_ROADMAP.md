# Lel_Yar Implementation Roadmap

## 1) Scope and Goal

Deliver an MVP React web app for smallholder farmers with:
- OTP auth
- Offline-first weather/market views
- AI chat via FastAPI
- Privacy-compliant profile and deletion flow

## 2) Team Workstreams

- Frontend stream: routing, UI, state, cache, forms
- Data stream: Supabase schema, RLS, seed data
- Backend stream: FastAPI chat + secure account deletion
- QA stream: offline behavior, auth edge cases, regression checks

## 3) Phased Delivery Plan

## Phase 0: Foundation (Day 1)

Deliverables:
- Non-Vite React build/dev setup confirmed
- Supabase project created
- Environment variable strategy finalized
- Base route shells for Auth and Main app

Exit criteria:
- App boots and routes render
- Supabase connectivity test works

## Phase 1: Auth and Onboarding (Day 1-2)

Deliverables:
- Phone OTP send/verify flow
- Session restore on app reload
- Protected routing and logout
- Profile setup form and save to `users`

Exit criteria:
- New user can register and reach Home
- Returning user auto-restores session

## Phase 2: Offline Data Layer (Day 2-3)

Deliverables:
- IndexedDB cache utilities
- Sync service for market/weather data
- Network-aware refresh logic
- UI states for stale/refreshing data

Exit criteria:
- App shows cached data when offline
- Online sync updates UI without reload

## Phase 3: Core Screens (Day 3-4)

Deliverables:
- Home dashboard cards
- Weather 7-day screen
- Market trend screen with charts
- Profile settings and language toggle

Exit criteria:
- All 5 main sections navigable
- Empty/loading/error states implemented

## Phase 4: AI Chat (Day 4-5)

Deliverables:
- FastAPI `/v1/chat` endpoint integration
- Typing indicator and retry UX
- Optional image upload + chat context
- Basic message history (optional table)

Exit criteria:
- User can send text/image and receive model answer
- Errors are visible and recoverable

## Phase 5: Privacy and Hardening (Day 5)

Deliverables:
- Delete account end-to-end flow
- RLS policy verification checks
- Log redaction and PII minimization pass
- Final QA checklist run

Exit criteria:
- Account deletion removes user-linked data
- Security checks pass for all sensitive routes

## 4) Suggested Task Breakdown

## Frontend Tasks

- Build `supabaseClient` singleton and auth hooks
- Create route guards for authenticated pages
- Implement cache read/write helpers
- Add sync scheduler and manual refresh button
- Implement chat UI state machine (idle, typing, error)

## Backend Tasks

- Implement token validation middleware
- Implement `/v1/chat` endpoint
- Add optional upload URL endpoint
- Implement `/v1/account/delete` endpoint
- Add request-level logging with request ID

## Data Tasks

- Run schema SQL and indexes
- Enable RLS and create policies
- Add seed rows for market/weather in test region
- Verify policies with two test users

## 5) Risk Register

- OTP delivery reliability by telecom provider
- Slow model response causing poor UX
- Incorrect RLS policy overexposure
- Stale cache not invalidated correctly
- Region data sparsity for pilot locations

Mitigations:
- Add OTP resend/retry UX
- Add timeout/retry for chat calls
- Test policies with positive/negative cases
- Add cache timestamps and max staleness
- Seed fallback demo data for presentation

## 6) QA and Acceptance Checklist

- [ ] Login/signup OTP works on fresh account
- [ ] Session persists after refresh
- [ ] Offline mode shows cached market/weather
- [ ] Reconnect triggers sync and updates views
- [ ] AI chat shows typing then response
- [ ] AI errors show user-friendly message
- [ ] Profile edit works
- [ ] Delete account removes access and data
- [ ] No secret keys exposed in frontend build

## 7) Demo Script (Hackathon)

1. Login with OTP.
2. Show dashboard data.
3. Simulate offline mode and show cached weather/market.
4. Ask AI question in Burmese and show response.
5. Open profile and show privacy controls.
6. Trigger delete-account confirmation flow (without final destructive action in live demo unless needed).

## 8) Milestone Output Artifacts

- Architecture doc
- SQL + RLS script
- API contract doc
- UI flow diagram (optional)
- Test checklist and risk log

## 9) Post-Hackathon Next Steps

- Add multilingual prompt tuning for Burmese dialect variants
- Add push notifications for weather alerts
- Add admin ingest pipeline for regional market prices
- Add analytics dashboards for adoption and impact
