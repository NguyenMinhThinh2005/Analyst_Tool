import "server-only";
import type { Pool } from "pg";
import { getDbPool } from "@/lib/db";
import {
  validateNormalizedStatusValue,
  type NormalizationKind,
  type NormalizedMetric,
  type NormalizedMetricInput,
  type ObservationStatus,
} from "./contract";

// ---------------------------------------------------------------------------
// Column list (explicit; no SELECT *)
// ---------------------------------------------------------------------------

const NORMALIZED_METRIC_COLUMNS = `
  id,
  content_id,
  metric_definition_id,
  source_observation_id,
  normalization_kind,
  normalization_version,
  target_age_seconds,
  status,
  numeric_value,
  calculated_at,
  created_at
`;

// ---------------------------------------------------------------------------
// Row type (raw DB output)
// ---------------------------------------------------------------------------

type NormalizedMetricRow = {
  id: string;
  content_id: string;
  metric_definition_id: string;
  source_observation_id: string;
  normalization_kind: string;
  normalization_version: number;
  target_age_seconds: number | null;
  status: string;
  numeric_value: string | number | null;
  calculated_at: Date;
  created_at: Date;
};

// ---------------------------------------------------------------------------
// Row mapper
// ---------------------------------------------------------------------------

function parseNormalizationKind(value: string): NormalizationKind {
  if (value === "identity") {
    return value;
  }
  throw new Error(`Invalid normalization_kind in database: ${value}`);
}

function parseStatus(value: string): ObservationStatus {
  if (
    value === "available" ||
    value === "not_available" ||
    value === "permission_denied"
  ) {
    return value;
  }
  throw new Error(`Invalid normalized metric status in database: ${value}`);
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

function mapNormalizedMetric(row: NormalizedMetricRow): NormalizedMetric {
  return {
    id: row.id,
    contentId: row.content_id,
    metricDefinitionId: row.metric_definition_id,
    sourceObservationId: row.source_observation_id,
    normalizationKind: parseNormalizationKind(row.normalization_kind),
    normalizationVersion: row.normalization_version,
    targetAgeSeconds: row.target_age_seconds,
    status: parseStatus(row.status),
    numericValue: parseNumericValue(row.numeric_value),
    calculatedAt: row.calculated_at,
    createdAt: row.created_at,
  };
}

// ---------------------------------------------------------------------------
// Repository operations
// ---------------------------------------------------------------------------

export type ListNormalizedMetricsOptions = {
  contentId: string;
  metricDefinitionId?: string;
  normalizationKind?: string;
};

/**
 * Upsert a normalized metric result.
 *
 * Idempotent: re-running with the same (source_observation_id, normalization_kind,
 * normalization_version, target_age_seconds) updates the calculated values without creating
 * duplicate rows.
 */
export async function upsertNormalizedMetric(
  input: NormalizedMetricInput,
  pool: Pool = getDbPool(),
): Promise<NormalizedMetric> {
  if (!validateNormalizedStatusValue(input.status, input.numericValue)) {
    throw new Error(
      `Invalid normalized metric status/value combination: status '${input.status}' with value '${input.numericValue}'.`,
    );
  }

  const result = await pool.query<NormalizedMetricRow>(
    `INSERT INTO normalized_metrics (
       content_id,
       metric_definition_id,
       source_observation_id,
       normalization_kind,
       normalization_version,
       target_age_seconds,
       status,
       numeric_value,
       calculated_at
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT (source_observation_id, normalization_kind, normalization_version, target_age_seconds)
     DO UPDATE SET
       status        = EXCLUDED.status,
       numeric_value = EXCLUDED.numeric_value,
       calculated_at = EXCLUDED.calculated_at
     RETURNING ${NORMALIZED_METRIC_COLUMNS}`,
    [
      input.contentId,
      input.metricDefinitionId,
      input.sourceObservationId,
      input.normalizationKind,
      input.normalizationVersion,
      input.targetAgeSeconds ?? null,
      input.status,
      input.numericValue,
      input.calculatedAt ?? new Date(),
    ],
  );

  const row = result.rows[0];
  if (!row) throw new Error("Normalized metric insert returned no row.");
  return mapNormalizedMetric(row);
}

/**
 * List all normalized metrics for a piece of content, ordered deterministically
 * by calculated_at DESC, id ASC.
 */
export async function listNormalizedMetrics(
  options: ListNormalizedMetricsOptions,
  pool: Pool = getDbPool(),
): Promise<NormalizedMetric[]> {
  const conditions = ["content_id = $1"];
  const values: unknown[] = [options.contentId];

  if (options.metricDefinitionId) {
    values.push(options.metricDefinitionId);
    conditions.push(`metric_definition_id = $${values.length}`);
  }

  if (options.normalizationKind) {
    values.push(options.normalizationKind);
    conditions.push(`normalization_kind = $${values.length}`);
  }

  const result = await pool.query<NormalizedMetricRow>(
    `SELECT ${NORMALIZED_METRIC_COLUMNS}
     FROM normalized_metrics
     WHERE ${conditions.join(" AND ")}
     ORDER BY calculated_at DESC, id ASC`,
    values,
  );

  return result.rows.map(mapNormalizedMetric);
}

/**
 * Lookup a specific normalized metric by its unique logical identity.
 */
export async function getNormalizedMetricByIdentity(
  sourceObservationId: string,
  normalizationKind: string,
  normalizationVersion: number,
  targetAgeSeconds: number | null,
  pool: Pool = getDbPool(),
): Promise<NormalizedMetric | null> {
  const result = await pool.query<NormalizedMetricRow>(
    `SELECT ${NORMALIZED_METRIC_COLUMNS}
     FROM normalized_metrics
     WHERE source_observation_id = $1
       AND normalization_kind    = $2
       AND normalization_version = $3
       AND (
         (target_age_seconds IS NULL AND $4::integer IS NULL)
         OR target_age_seconds = $4
       )`,
    [
      sourceObservationId,
      normalizationKind,
      normalizationVersion,
      targetAgeSeconds,
    ],
  );

  const row = result.rows[0];
  return row ? mapNormalizedMetric(row) : null;
}
