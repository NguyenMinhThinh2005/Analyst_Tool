# Decisions

## D-001 — 2026-08-18 — DNA v0.2 is authoritative

- Context: Project scope now includes Facebook Page, YouTube and TikTok, plus Hook/CTA Creative Winners.
- Choice: Use `DNA_LOCK.md` v0.2 as the highest repository source of truth below explicit new owner instructions.
- Reason: Preserves approved MVP scope and implementation order.
- Trade-off: New feature ideas that conflict with the DNA require an explicit owner decision and version bump.
- Approved by: Product owner.

## D-002 — 2026-08-18 — Foundation package strategy

- Context: DNA does not pin package versions; compatibility must be checked at install time and then locked.
- Choice: Declare approved packages using npm `latest` tags in the pre-install scaffold, then commit the exact `package-lock.json` produced in the first network-enabled environment.
- Reason: The current container cannot reach the npm registry, so exact install-time resolution cannot be completed here without inventing versions.
- Trade-off: CI intentionally fails its lockfile precondition until the first successful `npm install` is committed.
- Approved by: Implementation decision under DNA constraints; no product scope change.

## D-003 — 2026-08-18 — Minimal internal auth

- Context: Phase 0 requires simple internal auth; the MVP is single-operator and not a multi-tenant SaaS.
- Choice: Use server-side environment credentials plus a signed, HttpOnly, 12-hour session cookie. No credentials are stored in browser localStorage or the database.
- Reason: Minimal surface area that satisfies an internal access gate without introducing an auth SaaS dependency.
- Trade-off: This is intentionally not a multi-user identity system and must be reviewed during hardening.
- Approved by: Implementation decision within Phase 0.

## D-004 — 2026-08-18 — Local PostgreSQL development environment

- Context: Phase 0 required a real local database migration and schema smoke test while the host has no `psql` executable on PATH.
- Choice: Run PostgreSQL 18 as the only Docker Compose service, persist its data in a named volume and keep the Next.js application on the host.
- Reason: Provides a reproducible local PostgreSQL environment and container-based `psql` verification without containerizing unrelated application concerns.
- Trade-off: Local development requires Docker Desktop, and database lifecycle remains separate from the host-run Next.js process.
- Approved by: Implementation decision within Phase 0.
