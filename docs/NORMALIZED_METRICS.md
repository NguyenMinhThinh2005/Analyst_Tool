# Normalized Metrics Model

Phase 1 Slice 6 — Normalized Metric Foundation

## Overview

This document describes the normalized metric model introduced in migration
`0006_normalized_metrics.sql`. Normalized metrics represent deterministic,
reproducible transformations of point-in-time metric observations.

Normalized metrics serve as the clean relational foundation for downstream
cohort analysis and same-age performance benchmarks without introducing
opaque or non-deterministic statistical models.

No real platform API calls or AI inference are made in this slice. All fixtures are
`MOCK / UNVERIFIED`.

---

## Schema and provenance

| Column                  | Type                 | Notes                                                                                |
| ----------------------- | -------------------- | ------------------------------------------------------------------------------------ |
| `id`                    | `uuid`               | Internal primary key.                                                                |
| `content_id`            | `uuid` FK            | Parent content; `REFERENCES contents(id) ON DELETE RESTRICT`.                        |
| `metric_definition_id`  | `text` FK            | Versioned metric definition; `REFERENCES metric_definitions(id) ON DELETE RESTRICT`. |
| `source_observation_id` | `uuid` FK            | Provenance link; `REFERENCES metric_observations(id) ON DELETE RESTRICT`.            |
| `normalization_kind`    | `text`               | Transformation type (currently implemented: `identity` only).                        |
| `normalization_version` | `integer`            | Version integer (`> 0`) guaranteeing reproducible calculations.                      |
| `target_age_seconds`    | `integer` (nullable) | Target canonical age checkpoint in seconds (reserved for future checkpoint models).  |
| `status`                | `text`               | `available` \| `not_available` \| `permission_denied`.                               |
| `numeric_value`         | `numeric` (nullable) | Normalized decimal string. Non-null if and only if status is `available`.            |
| `calculated_at`         | `timestamptz`        | Calculation timestamp.                                                               |
| `created_at`            | `timestamptz`        | Row insertion timestamp.                                                             |

### Provenance chain

Every normalized metric is strictly traceable back through its source observation to raw payload snapshots:

```
normalized_metric
  → metric_observation (source_observation_id FK, ON DELETE RESTRICT)
    → raw_api_snapshot (raw_api_snapshot_id FK, ON DELETE RESTRICT, optional)
      → raw payload (JSONB)
```

Evidence cannot be silently deleted or erased while downstream normalized results depend on it.

### Logical uniqueness and idempotency

```sql
CONSTRAINT normalized_metrics_logical_identity_key UNIQUE NULLS NOT DISTINCT (
  source_observation_id,
  normalization_kind,
  normalization_version,
  target_age_seconds
)
```

- Re-running normalization with the exact same logical identity updates the calculated value idempotently.
- Different normalization versions or kinds coexist.

---

## Value and status semantics

The model preserves the DNA invariant:

$$\text{0} \neq \text{null} \neq \text{not\_available} \neq \text{permission\_denied}$$

1. **`available`**: `numeric_value` is preserved as a deterministic decimal string (e.g. `"1250"`, `"0"`, `"0.125"`). `"0"` is preserved distinctly from `null`.
2. **`not_available`**: `numeric_value` is `null`.
3. **`permission_denied`**: `numeric_value` is `null`.

---

## Canonical age checkpoints

DNA requires standardized age comparisons for same-age cohort analytics. Canonical checkpoints are centralized in `src/lib/metrics/normalized/contract.ts`:

- **1h** (3,600 seconds)
- **6h** (21,600 seconds)
- **24h** (86,400 seconds)
- **72h** (259,200 seconds)
- **7d** (604,800 seconds)
- **28d** (2,419,200 seconds)

### Checkpoint policy

- Checkpoints serve as standardized temporal markers for future same-age cohort analytics.
- Currently implemented normalization is **identity only**.
- **No interpolation** is performed in this slice.
- **No checkpoint assignment** is performed in this slice.
- **No ranking or cohort inference** is performed in this slice.

---

## Dependency chain

```
channels
  → contents
    → metric_definitions
      → metric_observations
        → normalized_metrics (Phase 1 Slice 6 — current)
          → same-age checkpoint analytics (future)
            → mock dashboard (future)
```
