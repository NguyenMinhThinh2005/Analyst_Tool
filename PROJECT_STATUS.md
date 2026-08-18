# Project Status

Last updated: 2026-08-18

## Current phase

**Phase 1 — Metric Registry + mock data (in progress)**

Phase 0 — Foundation is complete.

## Completed

- Adopted `DNA_LOCK.md` v0.2 as the repository source of truth.
- Created Next.js/TypeScript/Tailwind project structure.
- Added server-only PostgreSQL connection boundary and first SQL migration.
- Added a minimal environment-backed single-user auth gate with signed HttpOnly session cookie.
- Added deterministic `/api/health` endpoint and unit-test fixtures.
- Added Vitest, Playwright and CI configuration.
- Added required project memory files and documentation skeletons.
- Installed npm dependencies and generated `package-lock.json`.
- Passed formatting, lint, typecheck, unit-test, production-build and Playwright gates.
- Added a local PostgreSQL 18 Docker Compose service with persistent storage and healthcheck.
- Applied and verified `0001_foundation.sql`; a second migration run was idempotent.
- Product-owner Phase 0 manual acceptance passed.

## In progress

- Begin the smallest Phase 1 vertical slice: Metric Registry foundation.

## Blockers

- None for starting Phase 1 Slice 1.

## Phase 0 acceptance

- [x] Repository initialized and `DNA_LOCK.md` v0.2 installed at root.
- [x] App/database/auth/test/CI foundation files created.
- [x] Pure runtime smoke: health/session sign/session expiry/tamper rejection PASS.
- [x] Script/config syntax and JSON sanity checks PASS.
- [x] Secret-pattern scan found no committed credential value.
- [x] npm dependencies installed and exact `package-lock.json` generated.
- [x] `format:check` PASS.
- [x] `lint` PASS.
- [x] `typecheck` PASS.
- [x] unit tests PASS through Vitest (4/4).
- [x] production build PASS.
- [x] PostgreSQL 18 Docker container healthy with a named persistence volume.
- [x] initial PostgreSQL migration applied successfully.
- [x] migration rerun is idempotent.
- [x] schema verified through container `psql` (`schema_migrations`, `workspaces`).
- [x] Playwright smoke PASS (2/2).
- [x] product-owner manual acceptance PASS.
- [x] local environment and generated build artifacts are Git-ignored.

## Latest tests

- PASS: `npm run format:check`.
- PASS: `npm run lint`.
- PASS: `npm run typecheck`.
- PASS: `npm test` — 2 files, 4 tests, including valid, expired and tampered sessions.
- PASS: `npm run build`.
- PASS: `npm run test:e2e` — 2 Playwright Chromium tests.
- PASS: `docker compose config --quiet`.
- PASS: PostgreSQL 18 container healthcheck.
- PASS: first migration applied `0001_foundation.sql`; second run applied nothing.
- PASS: schema verification found `schema_migrations` and `workspaces`.
- PASS: product-owner manual acceptance for redirect, credential rejection/acceptance, session persistence, health response and foundation UI.
- PASS: clean/incognito browser showed no hydration warning; the earlier warning was browser-extension noise.
- Note: Vitest still reports its known CommonJS/ESM config-loader warning; tests pass and module architecture was intentionally unchanged.

## Next smallest step

Implement Phase 1 Slice 1: a deterministic Metric Registry schema, small mock fixture, registry lookup/filter module and focused tests. Do not begin OAuth or real platform integrations.
