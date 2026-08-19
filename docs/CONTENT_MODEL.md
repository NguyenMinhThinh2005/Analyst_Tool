# Content Model

Phase 1 Slice 4 — Channel + Content Metadata Foundation

## Overview

This document describes the channel and content metadata model introduced in
migration `0004_channel_content_foundation.sql`. No API calls are made in this
slice. All fixtures are `MOCK / UNVERIFIED`.

---

## Channel identity

A **channel** is one platform account/page/profile owned by a workspace.

| Column                | Type              | Notes                                                                                            |
| --------------------- | ----------------- | ------------------------------------------------------------------------------------------------ |
| `id`                  | `uuid`            | Internal primary key.                                                                            |
| `workspace_id`        | `uuid` FK         | Parent workspace; ON DELETE RESTRICT.                                                            |
| `platform`            | `text`            | `youtube` \| `facebook` \| `tiktok`                                                              |
| `external_channel_id` | `text`            | Platform-assigned identifier (e.g. YouTube channel ID). MOCK_UNVERIFIED in fixtures.             |
| `display_name`        | `text` (nullable) | Human-readable name. Null is valid when unavailable; do not invent a name.                       |
| `timezone`            | `text`            | IANA timezone string (e.g. `Asia/Ho_Chi_Minh`). Stored as metadata; see Timezone Contract below. |
| `created_at`          | `timestamptz`     | UTC instant of row creation.                                                                     |

### Uniqueness constraint

```
UNIQUE (workspace_id, platform, external_channel_id)
```

The same external channel identity cannot produce duplicate rows for a workspace.
`upsertChannel` is idempotent: re-running with the same external identity updates
`display_name` and `timezone` without creating a duplicate.

---

## Content identity

A **content** row holds the metadata of a single piece of published content
(video, short, post, reel or story). It is associated with exactly one channel.

| Column                | Type                 | Notes                                                                              |
| --------------------- | -------------------- | ---------------------------------------------------------------------------------- |
| `id`                  | `uuid`               | Internal primary key.                                                              |
| `channel_id`          | `uuid` FK            | Parent channel; ON DELETE RESTRICT.                                                |
| `external_content_id` | `text`               | Platform-assigned identifier (e.g. YouTube video ID). MOCK_UNVERIFIED in fixtures. |
| `content_type`        | `text`               | `video` \| `short` \| `post` \| `reel` \| `story`                                  |
| `title`               | `text` (nullable)    | Title or caption. Null is valid; do not invent a title when absent.                |
| `published_at`        | `timestamptz`        | See Timezone Contract.                                                             |
| `duration_seconds`    | `integer` (nullable) | Duration for video-type content; null for post/reel/story.                         |
| `created_at`          | `timestamptz`        | UTC instant of row creation.                                                       |

### What is NOT stored in contents

- **Raw API payloads** → `raw_api_snapshots` (Slice 3).
- **Analytics metrics** (views, reach, etc.) → `metric_observations` (future Slice 5).

### Uniqueness constraint

```
UNIQUE (channel_id, external_content_id)
```

The same logical piece of content cannot be duplicated for a channel.
`upsertContent` is idempotent: re-running with the same external identity
updates metadata without creating a duplicate row.

---

## Timezone contract

### published_at semantics

`published_at` is stored as `TIMESTAMPTZ` in PostgreSQL. The database stores the
exact UTC instant regardless of the originating offset.

**Correct usage:**

```
-- The following two values represent the same instant:
2026-08-19T08:00:00+07:00   ← local time with explicit offset
2026-08-19T01:00:00Z         ← UTC equivalent
```

Both are stored as `2026-08-19T01:00:00Z` in the database. The instant is
preserved; only the representation changes.

**Do not infer timezone from the application server or test machine.**
All timestamps in tests use explicit UTC offsets (`Z` or `+HH:MM`).

### channel.timezone

The `channels.timezone` column holds the IANA timezone string for the channel
(e.g. `America/New_York`, `Asia/Ho_Chi_Minh`, `Europe/London`).

This is **metadata** used to contextualise when content was published from the
creator's perspective. It does not affect how `published_at` is stored or
compared — those operations always use the UTC instant.

### Rules

1. Always store `published_at` as a UTC instant (use `Date` / `timestamptz`).
2. Never silently apply the machine timezone to derive a UTC value.
3. When displaying publication time to the user, convert using `channels.timezone`.
4. Two `published_at` values from different offsets but the same instant are
   equal after roundtrip.

---

## MOCK / UNVERIFIED fixtures

Fixtures in `src/lib/content/fixtures.ts` use synthetic data to exercise the
repository contract. They:

- Do **not** represent real channels, real content or real API responses.
- Do **not** claim any platform API capability.
- Contain no PII, OAuth tokens or real platform credentials.

All fixture labels contain `MOCK_UNVERIFIED`.

---

## No API sync yet

This slice establishes the schema and repository for local persistence only.
No platform API is called. The sync engine (idempotent fetch → raw snapshot →
parse → upsert channel/content) will be introduced in Phase 2 (YouTube vertical
slice) after OAuth is available.

---

## Dependency chain

```
channels
  → contents
    → metric_observations   (Phase 1 Slice 5 — future)
      → normalized_metrics  (future)
        → mock dashboard    (future)
```
