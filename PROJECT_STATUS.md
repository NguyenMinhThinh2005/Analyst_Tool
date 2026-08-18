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
- Added `0002_metric_registry.sql` with versioned metric-definition constraints and mock fixture rows.
- Added a deterministic in-memory Metric Registry with platform filtering, versioned lookup and duplicate detection.
- Added null-safe metric observation handling and focused registry tests.
- Added a server-only PostgreSQL loader for persisted metric definitions with parameterized filtering and lookup.
- Added a focused read-only PostgreSQL integration suite for loader ordering, filtering, lookup and metadata semantics.

## In progress

- Continue Phase 1 with the next small registry/data foundation slice; no route, UI or real platform integration has started.

## Blockers

- None.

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

## Phase 1 Slice 1 acceptance

- [x] `0001_foundation.sql` unchanged.
- [x] `0002_metric_registry.sql` applied successfully.
- [x] migration rerun is idempotent.
- [x] metric definition tuple uniqueness enforced in SQL and TypeScript.
- [x] mock fixtures cover YouTube, Facebook and TikTok without API capability claims.
- [x] platform filtering and versioned lookup implemented.
- [x] unavailable and permission-denied observations remain `null`, distinct from zero.
- [x] timezone and caveat metadata preserved.
- [x] format, lint, typecheck, 10/10 unit tests and production build PASS.
- [ ] Phase 1 complete; remaining slices are intentionally not implemented yet.

## Phase 1 Slice 2 acceptance

- [x] server-only boundary protects the PostgreSQL loader.
- [x] explicit-column queries use parameterized filters and deterministic ordering.
- [x] list, platform filter and versioned lookup map to existing domain definitions.
- [x] empty lookup returns `null`; availability, caveat, timezone, source and version remain unchanged.
- [x] unit tests remain database-independent (10/10 PASS).
- [x] PostgreSQL integration tests read real migrated fixtures (4/4 PASS).
- [x] no migration, route, UI, cache, ORM or external API added.
- [ ] Phase 1 complete; remaining slices are intentionally not implemented yet.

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
- PASS: `0002_metric_registry.sql` first run; idempotent second run applied nothing.
- PASS: database contains three rows explicitly sourced as `mock_fixture`.
- PASS: Phase 1 registry tests — 3 files, 10 tests total.
- PASS: Phase 1 format, lint, typecheck and production build.
- Not run for Phase 1: E2E, because this slice changes no route, UI, proxy or E2E configuration; the Phase 0 baseline E2E passed 2/2 immediately before its commit.
- PASS: Phase 1 Slice 2 PostgreSQL integration tests — 1 file, 4 tests.
- PASS: Slice 2 format, lint, typecheck, 10/10 unit tests and production build.
- Not run for Slice 2: E2E, because the loader is server-only library code and no route, UI, proxy or runtime entry point changed.
- Note: Vitest still reports its known CommonJS/ESM config-loader warning; tests pass and module architecture was intentionally unchanged.

## Next smallest step

Add a small server-side Metric Registry service that composes the PostgreSQL loader with the deterministic registry API. Do not add a route/UI or begin OAuth.
