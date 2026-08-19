# Project Status

Last updated: 2026-08-19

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
- Added `0003_raw_api_snapshots.sql` (append-only raw snapshot table with JSONB payload, SHA-256 checksum, platform, source operation, external resource ID and timezone-safe timestamps).
- Added SHA-256 / canonical-JSON checksum implementation (sorted keys, nested, array order preserved).
- Added server-only raw snapshot repository (insert + list; no update/delete).
- Added mock fixtures for YouTube, Facebook and TikTok (MOCK/UNVERIFIED; no PII, token or API capability claim).
- Added 5/5 checksum unit tests and 10/10 PostgreSQL integration tests.

## In progress

- Phase 1 Slice 4 (Content Metadata Foundation) — not yet started.
- Remaining Phase 1 slices not yet started.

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

## Phase 1 Slice 3 acceptance

- [x] `0001_foundation.sql` unchanged.
- [x] `0002_metric_registry.sql` unchanged.
- [x] `0003_raw_api_snapshots.sql` applied successfully; idempotent rerun applied nothing.
- [x] schema_migrations contains all three migrations.
- [x] append-only repository: no UPDATE or DELETE production operations exposed.
- [x] server-only boundary (`import "server-only"`) protects the repository.
- [x] parameterized SQL; explicit columns; no SELECT *.
- [x] SHA-256 checksum over canonical JSON (sorted object keys, nested, array order preserved).
- [x] mock fixtures for YouTube, Facebook and TikTok labeled MOCK_UNVERIFIED; no PII, token or capability claim.
- [x] same resource can have multiple historical snapshots; no UNIQUE constraint blocks history.
- [x] list ordering deterministic (fetched_at, created_at, id).
- [x] unit tests 5/5 PASS (key ordering, nested key ordering, scalar change, array order, deterministic repeat).
- [x] PostgreSQL integration tests 10/10 PASS.
- [x] format, lint, typecheck, production build PASS.
- [x] Slice 3 committed.
- [ ] Phase 1 complete; remaining slices are intentionally not implemented yet.

## Security note — Slice 3 closeout

- Local development credential accidentally appeared in agent command output during Slice 3 session.
- All three local development credentials rotated (POSTGRES_PASSWORD, APP_ADMIN_PASSWORD, APP_SESSION_SECRET).
- Local PostgreSQL volume recreated; schema restored via migrations.
- No credential committed to the repository.
- No production data involved; database contained only migrations and mock fixture rows.

## Latest tests

- PASS: `npm run format:check`.
- PASS: `npm run lint`.
- PASS: `npm run typecheck`.
- PASS: `npm test` — 4 files, 15 tests (5 checksum, 6 registry, 3 session, 1 health).
- PASS: `npm run build` (Next.js 16.3.1 Turbopack, all routes compiled).
- PASS: `npm run test:integration` — 2 files, 14 tests (4 metric loader + 10 snapshot repository).
- PASS: `git diff --check` — LF→CRLF autocrlf notice on Windows; no trailing whitespace errors.
- PASS: `npm run db:migrate` first run (post-rotation) — applied 0001, 0002, 0003.
- PASS: `npm run db:migrate` second run — idempotent, applied nothing.
- PASS: schema verified — schema_migrations contains 0001, 0002, 0003.
- Not run for Slice 3: E2E, because this slice adds server-only library code and no route, UI, proxy or runtime entry point changed.

## Next smallest step

Add the smallest server-side slice that advances Phase 1 toward its completion — no route, UI or OAuth. Phase 1 is still in progress.
