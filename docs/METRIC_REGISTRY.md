# Metric Registry

Status: Phase 1 Slice 1 foundation implemented with mock fixtures. No platform API capability is verified yet.

## Contract

Each versioned metric definition records:

| Field               | Requirement                                                          |
| ------------------- | -------------------------------------------------------------------- |
| `id`                | Stable identifier such as `youtube.views.v1`                         |
| `platform`          | `youtube`, `facebook`, or `tiktok`                                   |
| `metric_key`        | Stable platform-scoped key                                           |
| `display_name`      | Human-readable label                                                 |
| `description`       | Exact semantic description                                           |
| `unit`              | Count, rate, seconds, currency, etc.                                 |
| `value_type`        | Integer, decimal, rate, duration, or currency                        |
| `source`            | Provenance; current fixtures use `mock_fixture`                      |
| `formula`           | Deterministic formula or `null` for a source value                   |
| `timezone_behavior` | How observation and channel/account timezones are retained           |
| `version`           | Positive integer; increment rather than overwrite semantic history   |
| `caveat`            | Sampling, delay, permission, scope, mock status, or other limitation |
| `availability`      | `available`, `not_available`, or `permission_dependent`              |
| `created_at`        | Registry record creation timestamp                                   |

PostgreSQL enforces uniqueness for `(platform, metric_key, version)`. The TypeScript registry applies the same tuple rule when loading in-memory definitions.

## Mock fixtures

The initial fixture contains three contract examples:

| ID                  | Availability           | Purpose                                |
| ------------------- | ---------------------- | -------------------------------------- |
| `youtube.views.v1`  | `available`            | Available count scenario               |
| `facebook.reach.v1` | `permission_dependent` | Permission-dependent metadata scenario |
| `tiktok.views.v1`   | `not_available`        | Unavailable metadata and null scenario |

These statuses are fixture scenarios only. They do not claim that an official endpoint, scope, field, or metric is actually available. Those claims remain deferred to the platform-specific phases and must be verified using official documentation and a real authorized account/app.

## Deterministic behavior

- Registry lookup requires platform, key, and version.
- Platform filtering does not merge definitions across platforms.
- `0` is preserved as a real available value.
- `not_available` and `permission_denied` observations resolve to `null`, never `0`.
- Timezone behavior and caveats remain definition metadata and are not inferred by AI.

## Server-side loading

Persisted definitions can be loaded directly from PostgreSQL through the server-only metric definition loader. The loader selects explicit columns, uses parameterized platform/key/version filters, maps database rows into the existing domain contract and returns definitions in deterministic platform/key/version order.

PostgreSQL is the source for persisted definitions. The TypeScript fixture remains a mock/test/bootstrap representation of the same initial contract; it is not evidence of a real platform API capability. No metric API route, UI or platform integration exists yet.

No metric may be invented to fill a platform capability gap.
