# Project Status

Last updated: 2026-08-19

## Current phase

**Phase 1 — Metric Registry + mock data (COMPLETE)**

Phase 0 — Foundation is complete.
Phase 1 — Metric Registry + mock data is complete.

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
- Added `0004_channel_content_foundation.sql` (channels + contents tables with UNIQUE identity constraints and timezone-safe timestamps).
- Added server-only channel + content repository (upsertChannel, getChannelByExternalId, upsertContent, listContents, getContentByExternalId).
- Added MOCK/UNVERIFIED channel + content fixtures for YouTube, Facebook and TikTok.
- Added timezone foundation tests (A–E): published_at roundtrip, equivalent offset instants, channel timezone metadata, UTC conversion, no machine-timezone dependency.
- Added 18/18 PostgreSQL integration tests for Slice 4.
- Created docs/CONTENT_MODEL.md documenting channel/content identity, timezone contract and MOCK/UNVERIFIED fixtures.
- Added `0005_metric_observations.sql` (metric_observations table with value/status CHECK constraint, content/metric_definition FKs, nullable raw_api_snapshot_id provenance link, and UNIQUE constraint).
- Added deterministic content age calculation helper and observation status/value validation helper with 14/14 unit tests.
- Added server-only metric observation repository (upsertMetricObservation, listMetricObservations, getMetricObservationByIdentity).
- Added MOCK/UNVERIFIED observation fixtures for YouTube, Facebook and TikTok covering positive, zero, not_available, and permission_denied.
- Added 16/16 PostgreSQL integration tests for Slice 5.
- Created docs/METRIC_OBSERVATIONS.md documenting observation identity, value/status invariants, content age, provenance with ON DELETE RESTRICT, and MOCK/UNVERIFIED status.
- Added `0006_normalized_metrics.sql` (normalized_metrics table with content FK, metric_definition FK, source_observation_id FK with ON DELETE RESTRICT, status/value CHECK constraint, and unique logical identity constraint).
- Added canonical age checkpoints definition (1h, 6h, 24h, 72h, 7d, 28d) and descriptive checkpoint resolution helper.
- Added pure identity normalization function with 17/17 unit tests.
- Added server-only normalized metrics repository (upsertNormalizedMetric, listNormalizedMetrics, getNormalizedMetricByIdentity).
- Added MOCK/UNVERIFIED normalized metric fixtures for YouTube, Facebook and TikTok.
- Added 16/16 PostgreSQL integration tests for Slice 6.
- Created docs/NORMALIZED_METRICS.md documenting normalization purpose, provenance chain, and canonical age checkpoints.
- Added deterministic mock overview view-model and pure formatters (`src/lib/dashboard/mock-overview.ts`).
- Added unit tests for mock overview formatters and view-model (12/12 PASS).
- Added `/overview` Server Component page with platform cards, metric table, health notice, and navigation.
- Enhanced typography, contrast, and visual readability on `/overview` (14–16px text, high-contrast badges and borders).
- Added Playwright E2E tests with dedicated test credentials and `APP_AUTH_MODE=local` (10/10 PASS across 2 test files).
- Created `docs/MOCK_OVERVIEW.md`.
- Product-owner manual acceptance passed for Phase 1 Mock Overview (functional and visual readability).

## In progress

- None. Phase 1 is complete.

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

## Phase 1 Slice 4 acceptance

- [x] `0001_foundation.sql` unchanged.
- [x] `0002_metric_registry.sql` unchanged.
- [x] `0003_raw_api_snapshots.sql` unchanged.
- [x] `0004_channel_content_foundation.sql` applied successfully; idempotent rerun applied nothing.
- [x] schema_migrations contains all four migrations.
- [x] channels created with workspace FK, platform constraint and UNIQUE (workspace, platform, external_channel_id).
- [x] contents created with channel FK, content_type constraint and UNIQUE (channel_id, external_content_id).
- [x] raw API payloads NOT duplicated into contents (belong in raw_api_snapshots).
- [x] analytics metrics NOT stored in contents (belong in metric_observations, future).
- [x] upsertChannel is idempotent: same external identity updates metadata, does not duplicate.
- [x] upsertContent is idempotent: same external content id does not duplicate.
- [x] server-only boundary (`import "server-only"`) protects the repository.
- [x] parameterized SQL; explicit columns; no SELECT *.
- [x] channel timezone metadata preserved (IANA string).
- [x] published_at is TIMESTAMPTZ (timezone-safe).
- [x] timezone test A: published_at roundtrip preserves exact UTC instant.
- [x] timezone test B: +07:00 and UTC representations of same instant compare equal after roundtrip.
- [x] timezone test C: channel timezone metadata preserved independently of published_at.
- [x] timezone test D: UTC conversion does not change stored instant.
- [x] timezone test E: explicit UTC offsets used; no silent machine-timezone inference.
- [x] MOCK/UNVERIFIED fixtures for YouTube, Facebook and TikTok (no PII, no API capability claim).
- [x] deterministic list ordering (published_at DESC, id ASC).
- [x] unknown content lookup returns null.
- [x] FK integrity enforced (content with non-existent channel_id rejected).
- [x] format, lint, typecheck, 15/15 unit tests, 32/32 integration tests and production build PASS.
- [x] Slice 4 committed.
- [ ] Phase 1 complete; remaining slices are intentionally not implemented yet.

## Phase 1 Slice 5 acceptance

- [x] `0001_foundation.sql` unchanged.
- [x] `0002_metric_registry.sql` unchanged.
- [x] `0003_raw_api_snapshots.sql` unchanged.
- [x] `0004_channel_content_foundation.sql` unchanged.
- [x] `0005_metric_observations.sql` applied successfully; idempotent rerun applied nothing.
- [x] schema_migrations contains all five migrations.
- [x] metric_observations created with content FK, metric_definition FK, and nullable raw_api_snapshot_id FK.
- [x] status/value invariant CHECK constraint enforced: available requires numeric_value; not_available / permission_denied requires null.
- [x] 0 is preserved as a valid numeric observation (distinct from null).
- [x] content_age_seconds calculated deterministically and non-negative.
- [x] content age unit tests 12/12 PASS (same instant, +1h, +24h, timezone offset invariance, pre-publication rejection, status/value validation).
- [x] duplicate logical observation prevented via UNIQUE(content_id, metric_definition_id, observed_at) with idempotent upsert.
- [x] observations at different observed_at timestamps coexist forming historical timeline.
- [x] server-only boundary (`import "server-only"`) protects the repository.
- [x] parameterized SQL; explicit columns; no SELECT *.
- [x] deterministic list ordering (observed_at DESC, id ASC).
- [x] MOCK/UNVERIFIED fixtures for YouTube, Facebook and TikTok.
- [x] PostgreSQL integration tests 16/16 PASS.
- [x] format, lint, typecheck, 29/29 unit tests, 48/48 integration tests and production build PASS.
- [x] Slice 5 committed.
- [ ] Phase 1 complete; remaining slices are intentionally not implemented yet.

## Phase 1 Slice 6 acceptance

- [x] `0001_foundation.sql` unchanged.
- [x] `0002_metric_registry.sql` unchanged.
- [x] `0003_raw_api_snapshots.sql` unchanged.
- [x] `0004_channel_content_foundation.sql` unchanged.
- [x] `0005_metric_observations.sql` unchanged.
- [x] `0006_normalized_metrics.sql` applied successfully; idempotent rerun applied nothing.
- [x] schema_migrations contains all six migrations.
- [x] normalized_metrics created with content FK, metric_definition FK, and source_observation_id FK with ON DELETE RESTRICT.
- [x] status/value invariant CHECK constraint enforced (available requires numeric_value; not_available / permission_denied requires null).
- [x] 0 is preserved as a valid numeric normalized metric ("0", distinct from null).
- [x] canonical age checkpoints defined in central contract (1h, 6h, 24h, 72h, 7d, 28d).
- [x] pure identity normalization function with 17/17 unit tests.
- [x] duplicate logical normalization prevented via unique identity key with idempotent upsert.
- [x] multiple normalization versions and kinds coexist.
- [x] server-only boundary (`import "server-only"`) protects the repository.
- [x] parameterized SQL; explicit columns; no SELECT *.
- [x] deterministic list ordering (calculated_at DESC, id ASC).
- [x] MOCK/UNVERIFIED fixtures for YouTube, Facebook and TikTok.
- [x] PostgreSQL integration tests 16/16 PASS.
- [x] format, lint, typecheck, 46/46 unit tests, 64/64 integration tests and production build PASS.

## Phase 1 Slice 7 acceptance

- [x] No database migration added for Slice 7 (0001–0006 unchanged).
- [x] Pure deterministic mock overview view-model created (`src/lib/dashboard/mock-overview.ts`).
- [x] No `Date.now()` or `Math.random()` used in dashboard mock data or formatters.
- [x] DNA metric value semantics preserved: available "0" renders as 0, not_available renders as "Not available", permission_denied renders as "Permission denied".
- [x] Explicit channel timezone preserved and rendered alongside UTC instant.
- [x] Numeric strings formatted safely without lossy `Number()` cast.
- [x] Clear `MOCK / UNVERIFIED` badge and warning banner visible.
- [x] Platform cards for YouTube, Facebook, and TikTok display "Not connected / Mock data".
- [x] Navigation between root Home and `/overview` functioning.
- [x] Server Component used without unnecessary client components or client-side fetch.
- [x] Unit tests 12/12 PASS for mock overview.
- [x] Playwright E2E tests 10/10 PASS (with APP_AUTH_MODE=local and dedicated test credentials).
- [x] format, lint, typecheck, 58/58 unit tests, 64/64 integration tests, 10/10 E2E tests, and production build PASS.
- [x] Product-owner visual retest acceptance (PASS — 2026-08-19).
- [x] Phase 1 complete (2026-08-19).

## Latest tests

- PASS: `npm run format:check`.
- PASS: `npm run lint`.
- PASS: `npm run typecheck`.
- PASS: `npm test` — 7 files, 58 tests (5 checksum, 6 registry, 3 session, 1 health, 14 content-age, 17 normalize, 12 mock-overview).
- PASS: `npm run build` (Next.js 16.3.1 Turbopack, all routes compiled).
- PASS: `npm run test:integration` — 5 files, 64 tests (4 metric loader + 10 snapshot repository + 18 content repository + 16 observation repository + 16 normalized repository).
- PASS: `npm run test:e2e` — 2 files, 10 tests (3 foundation + 7 mock overview/auth).
- PASS: `git diff --check` — LF→CRLF autocrlf notice on Windows; no trailing whitespace errors.
- Schema verified — schema_migrations contains 0001, 0002, 0003, 0004, 0005, 0006.

## Next phase

Phase 2 — YouTube Vertical Slice (awaiting product owner initiation). No Phase 2 work has been started.
