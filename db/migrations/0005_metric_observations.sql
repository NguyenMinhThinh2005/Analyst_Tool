-- Metric Observations: point-in-time observations of a metric for a specific piece of content.
-- Tied to:
--   content_id (FK -> contents)
--   metric_definition_id (FK -> metric_definitions)
--   observed_at (TIMESTAMPTZ UTC instant of observation)
--
-- Critical invariants:
--   0 != null != not_available != permission_denied
--   available: numeric_value MUST NOT be null (0 is a valid value)
--   not_available / permission_denied: numeric_value MUST be null
--
-- content_age_seconds: non-negative integer representing age of content at observation time.
-- raw_api_snapshot_id: optional nullable FK -> raw_api_snapshots for evidence provenance.
--
-- Idempotency: re-running with the same (content_id, metric_definition_id, observed_at)
-- updates the observation rather than duplicating rows.

CREATE TABLE metric_observations (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id            uuid NOT NULL REFERENCES contents(id) ON DELETE RESTRICT,
  metric_definition_id  text NOT NULL REFERENCES metric_definitions(id) ON DELETE RESTRICT,
  observed_at           timestamptz NOT NULL,
  content_age_seconds   integer NOT NULL CHECK (content_age_seconds >= 0),
  status                text NOT NULL CHECK (
    status IN ('available', 'not_available', 'permission_denied')
  ),
  numeric_value         numeric,
  raw_api_snapshot_id   uuid REFERENCES raw_api_snapshots(id) ON DELETE RESTRICT,
  created_at            timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT metric_observations_value_status_check CHECK (
    (status = 'available' AND numeric_value IS NOT NULL) OR
    (status IN ('not_available', 'permission_denied') AND numeric_value IS NULL)
  ),
  UNIQUE (content_id, metric_definition_id, observed_at)
);

-- Index to support querying observations for a piece of content in deterministic order.
CREATE INDEX metric_observations_content_idx
  ON metric_observations (content_id, observed_at DESC, id);

-- Index to support querying observations by metric definition.
CREATE INDEX metric_observations_definition_idx
  ON metric_observations (metric_definition_id, observed_at DESC, id);
