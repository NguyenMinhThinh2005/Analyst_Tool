-- Normalized Metrics: deterministic transformation of metric observations for downstream analytics.
-- Tied to:
--   content_id (FK -> contents)
--   metric_definition_id (FK -> metric_definitions)
--   source_observation_id (FK -> metric_observations ON DELETE RESTRICT)
--
-- Provenance:
--   source_observation_id retains strict traceability to the raw observation.
--   Deleting an observation while a normalized metric depends on it is RESTRICTED.
--
-- Invariants:
--   0 != null != not_available != permission_denied
--   available: numeric_value MUST NOT be null (0 is a valid measurement)
--   not_available / permission_denied: numeric_value MUST be null
--
-- Idempotency:
--   UNIQUE NULLS NOT DISTINCT (source_observation_id, normalization_kind, normalization_version, target_age_seconds)

CREATE TABLE normalized_metrics (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id              uuid NOT NULL REFERENCES contents(id) ON DELETE RESTRICT,
  metric_definition_id    text NOT NULL REFERENCES metric_definitions(id) ON DELETE RESTRICT,
  source_observation_id   uuid NOT NULL REFERENCES metric_observations(id) ON DELETE RESTRICT,
  normalization_kind      text NOT NULL,
  normalization_version   integer NOT NULL CHECK (normalization_version > 0),
  target_age_seconds      integer CHECK (target_age_seconds IS NULL OR target_age_seconds >= 0),
  status                  text NOT NULL CHECK (
    status IN ('available', 'not_available', 'permission_denied')
  ),
  numeric_value           numeric,
  calculated_at           timestamptz NOT NULL DEFAULT now(),
  created_at              timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT normalized_metrics_value_status_check CHECK (
    (status = 'available' AND numeric_value IS NOT NULL) OR
    (status IN ('not_available', 'permission_denied') AND numeric_value IS NULL)
  ),
  CONSTRAINT normalized_metrics_logical_identity_key UNIQUE NULLS NOT DISTINCT (
    source_observation_id,
    normalization_kind,
    normalization_version,
    target_age_seconds
  )
);

-- Index for deterministic listing of normalized metrics by content
CREATE INDEX normalized_metrics_content_idx
  ON normalized_metrics (content_id, calculated_at DESC, id);

-- Index for provenance lookups by source observation
CREATE INDEX normalized_metrics_source_obs_idx
  ON normalized_metrics (source_observation_id);
