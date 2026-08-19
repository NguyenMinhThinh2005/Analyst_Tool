# Metric Observations Model

Phase 1 Slice 5 — Metric Observation Foundation

## Overview

This document describes the metric observation model introduced in migration
`0005_metric_observations.sql`. Metric observations represent point-in-time
measurements of a versioned metric for a specific piece of content.

No real platform API calls are made in this slice. All fixtures are
`MOCK / UNVERIFIED`.

---

## Observation identity and schema

| Column                 | Type                 | Notes                                                                                |
| ---------------------- | -------------------- | ------------------------------------------------------------------------------------ |
| `id`                   | `uuid`               | Internal primary key.                                                                |
| `content_id`           | `uuid` FK            | Parent content; `REFERENCES contents(id) ON DELETE RESTRICT`.                        |
| `metric_definition_id` | `text` FK            | Versioned metric definition; `REFERENCES metric_definitions(id) ON DELETE RESTRICT`. |
| `observed_at`          | `timestamptz`        | Exact UTC instant of observation.                                                    |
| `content_age_seconds`  | `integer`            | Age of content in seconds at observation time (`>= 0`).                              |
| `status`               | `text`               | `available` \| `not_available` \| `permission_denied`.                               |
| `numeric_value`        | `numeric` (nullable) | Measurement value as decimal string. Non-null if and only if status is `available`.  |
| `raw_api_snapshot_id`  | `uuid` FK (nullable) | Optional provenance link; `REFERENCES raw_api_snapshots(id) ON DELETE RESTRICT`.     |
| `created_at`           | `timestamptz`        | Row insertion timestamp.                                                             |

### Logical uniqueness and idempotency

```sql
UNIQUE (content_id, metric_definition_id, observed_at)
```

- Re-running an observation with the exact same `(content_id, metric_definition_id, observed_at)`
  performs an idempotent update (`upsertMetricObservation`) without creating duplicate rows.
- Observations at different `observed_at` timestamps coexist, forming a full historical timeline.

---

## Value and status semantics

The repository and database enforce the critical DNA invariant:

$$\text{0} \neq \text{null} \neq \text{not\_available} \neq \text{permission\_denied}$$

### State rules

1. **`available`**:
   - `numeric_value` **MUST NOT** be `null`. Preserved as a decimal string (e.g. `"1250"`, `"0"`, `"0.125"`) to avoid JavaScript floating-point precision loss.
   - `"0"` is a valid numeric measurement (e.g. 0 views, 0 reach) and is preserved distinctly from `null`.
   - `null` is **never** converted or coerced to `"0"`.
2. **`not_available`**:
   - `numeric_value` **MUST** be `null`.
   - Used when a platform does not provide or support the metric.
3. **`permission_denied`**:
   - `numeric_value` **MUST** be `null`.
   - Used when the authenticated token or user scope lacks permission to read the metric.

### Database CHECK constraint

```sql
CONSTRAINT metric_observations_value_status_check CHECK (
  (status = 'available' AND numeric_value IS NOT NULL) OR
  (status IN ('not_available', 'permission_denied') AND numeric_value IS NULL)
)
```

---

## Content age calculation

`content_age_seconds` represents the elapsed time from publication to observation:

$$\text{content\_age\_seconds} = \lfloor \frac{\text{observed\_at} - \text{published\_at}}{1000} \rfloor$$

- Same instant: `0`
- +1 hour: `3600`
- +24 hours: `86400`
- Timezone offsets representing the same instant compute the exact same age.
- Observations before publication time are rejected with an error; negative ages are rejected by PostgreSQL constraint `CHECK (content_age_seconds >= 0)`.

---

## Provenance link (`raw_api_snapshot_id`)

- An optional nullable foreign key to `raw_api_snapshots(id)` is provided for traceability.
- Uses `ON DELETE RESTRICT` so evidence cannot be deleted while dependent observations exist.
- Mock fixtures and synthetic tests do not require a raw snapshot (may be `null`).

---

## MOCK / UNVERIFIED fixtures

Fixtures in `src/lib/metrics/observations/fixtures.ts` use synthetic test data to exercise:

- Positive available values
- Available zero values (`0`)
- `not_available` scenarios
- `permission_denied` scenarios

These do **not** claim actual platform capability.

---

## Dependency chain

```
channels
  → contents
    → metric_definitions
      → metric_observations (Phase 1 Slice 5 — current)
        → normalized_metrics (Phase 1 Slice 6 — future)
          → mock dashboard   (future)
```
