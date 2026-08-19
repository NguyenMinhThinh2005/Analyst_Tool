import "server-only";
import type { Pool } from "pg";
import { getDbPool } from "@/lib/db";
import {
  validateObservationStatusValue,
  type MetricObservation,
  type MetricObservationInput,
  type ObservationStatus,
} from "./contract";

// ---------------------------------------------------------------------------
// Column list (explicit; no SELECT *)
// ---------------------------------------------------------------------------

const METRIC_OBSERVATION_COLUMNS = `
  id,
  content_id,
  metric_definition_id,
  observed_at,
  content_age_seconds,
  status,
  numeric_value,
  raw_api_snapshot_id,
  created_at
`;

// ---------------------------------------------------------------------------
// Row type (raw DB output)
// ---------------------------------------------------------------------------

type MetricObservationRow = {
  id: string;
  content_id: string;
  metric_definition_id: string;
  observed_at: Date;
  content_age_seconds: number;
  status: string;
  numeric_value: string | number | null;
  raw_api_snapshot_id: string | null;
  created_at: Date;
};

// ---------------------------------------------------------------------------
// Row mapper
// ---------------------------------------------------------------------------

function parseStatus(value: string): ObservationStatus {
  if (
    value === "available" ||
    value === "not_available" ||
    value === "permission_denied"
  ) {
    return value;
  }
  throw new Error(`Invalid metric observation status in database: ${value}`);
}

function parseNumericValue(value: string | number | null): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  const str = String(value);
  if (!/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(str)) {
    throw new Error(`Invalid numeric value in database: ${value}`);
  }
  return str;
}

function mapMetricObservation(row: MetricObservationRow): MetricObservation {
  return {
    id: row.id,
    contentId: row.content_id,
    metricDefinitionId: row.metric_definition_id,
    observedAt: row.observed_at,
    contentAgeSeconds: row.content_age_seconds,
    status: parseStatus(row.status),
    numericValue: parseNumericValue(row.numeric_value),
    rawApiSnapshotId: row.raw_api_snapshot_id,
    createdAt: row.created_at,
  };
}

// ---------------------------------------------------------------------------
// Repository operations
// ---------------------------------------------------------------------------

export type ListMetricObservationsOptions = {
  contentId: string;
  metricDefinitionId?: string;
};

/**
 * Upsert a metric observation.
 *
 * Idempotent: re-running with the same (content_id, metric_definition_id, observed_at)
 * updates the numeric value, status, age and provenance without creating duplicate rows.
 *
 * Rejects invalid status/value combinations per DNA rules (e.g. available + null).
 */
export async function upsertMetricObservation(
  input: MetricObservationInput,
  pool: Pool = getDbPool(),
): Promise<MetricObservation> {
  if (!validateObservationStatusValue(input.status, input.numericValue)) {
    throw new Error(
      `Invalid metric observation status/value combination: status '${input.status}' with value '${input.numericValue}'.`,
    );
  }

  if (input.contentAgeSeconds < 0) {
    throw new Error(
      `Invalid content age: ${input.contentAgeSeconds}s. Content age cannot be negative.`,
    );
  }

  const result = await pool.query<MetricObservationRow>(
    `INSERT INTO metric_observations (
       content_id,
       metric_definition_id,
       observed_at,
       content_age_seconds,
       status,
       numeric_value,
       raw_api_snapshot_id
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (content_id, metric_definition_id, observed_at)
     DO UPDATE SET
       content_age_seconds = EXCLUDED.content_age_seconds,
       status              = EXCLUDED.status,
       numeric_value       = EXCLUDED.numeric_value,
       raw_api_snapshot_id = EXCLUDED.raw_api_snapshot_id
     RETURNING ${METRIC_OBSERVATION_COLUMNS}`,
    [
      input.contentId,
      input.metricDefinitionId,
      input.observedAt,
      input.contentAgeSeconds,
      input.status,
      input.numericValue,
      input.rawApiSnapshotId ?? null,
    ],
  );

  const row = result.rows[0];
  if (!row) throw new Error("Metric observation insert returned no row.");
  return mapMetricObservation(row);
}

/**
 * List all metric observations for a piece of content, ordered deterministically
 * by observed_at DESC, id ASC.
 */
export async function listMetricObservations(
  options: ListMetricObservationsOptions,
  pool: Pool = getDbPool(),
): Promise<MetricObservation[]> {
  const conditions = ["content_id = $1"];
  const values: unknown[] = [options.contentId];

  if (options.metricDefinitionId) {
    values.push(options.metricDefinitionId);
    conditions.push(`metric_definition_id = $${values.length}`);
  }

  const result = await pool.query<MetricObservationRow>(
    `SELECT ${METRIC_OBSERVATION_COLUMNS}
     FROM metric_observations
     WHERE ${conditions.join(" AND ")}
     ORDER BY observed_at DESC, id ASC`,
    values,
  );

  return result.rows.map(mapMetricObservation);
}

/**
 * Lookup a specific metric observation by its unique logical identity
 * (contentId, metricDefinitionId, observedAt).
 */
export async function getMetricObservationByIdentity(
  contentId: string,
  metricDefinitionId: string,
  observedAt: Date,
  pool: Pool = getDbPool(),
): Promise<MetricObservation | null> {
  const result = await pool.query<MetricObservationRow>(
    `SELECT ${METRIC_OBSERVATION_COLUMNS}
     FROM metric_observations
     WHERE content_id           = $1
       AND metric_definition_id = $2
       AND observed_at          = $3`,
    [contentId, metricDefinitionId, observedAt],
  );

  const row = result.rows[0];
  return row ? mapMetricObservation(row) : null;
}
