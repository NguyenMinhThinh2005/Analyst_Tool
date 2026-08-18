import "server-only";
import type { Pool } from "pg";
import { getDbPool } from "@/lib/db";
import type {
  MetricAvailability,
  MetricDefinition,
  MetricPlatform,
  MetricValueType,
} from "./registry";

const METRIC_DEFINITION_COLUMNS = `
  id,
  platform,
  metric_key,
  display_name,
  description,
  unit,
  value_type,
  source,
  formula,
  timezone_behavior,
  version,
  caveat,
  availability
`;

type MetricDefinitionRow = {
  id: string;
  platform: string;
  metric_key: string;
  display_name: string;
  description: string;
  unit: string;
  value_type: string;
  source: string;
  formula: string | null;
  timezone_behavior: string;
  version: number;
  caveat: string | null;
  availability: string;
};

function parsePlatform(value: string): MetricPlatform {
  if (value === "youtube" || value === "facebook" || value === "tiktok") {
    return value;
  }
  throw new Error(`Invalid metric platform in database: ${value}`);
}

function parseValueType(value: string): MetricValueType {
  if (
    value === "integer" ||
    value === "decimal" ||
    value === "rate" ||
    value === "duration" ||
    value === "currency"
  ) {
    return value;
  }
  throw new Error(`Invalid metric value type in database: ${value}`);
}

function parseAvailability(value: string): MetricAvailability {
  if (
    value === "available" ||
    value === "not_available" ||
    value === "permission_dependent"
  ) {
    return value;
  }
  throw new Error(`Invalid metric availability in database: ${value}`);
}

function mapMetricDefinition(row: MetricDefinitionRow): MetricDefinition {
  return {
    id: row.id,
    platform: parsePlatform(row.platform),
    key: row.metric_key,
    displayName: row.display_name,
    description: row.description,
    unit: row.unit,
    valueType: parseValueType(row.value_type),
    source: row.source,
    formula: row.formula,
    timezoneBehavior: row.timezone_behavior,
    version: row.version,
    caveat: row.caveat,
    availability: parseAvailability(row.availability),
  };
}

export async function loadMetricDefinitions(
  platform?: MetricPlatform,
  pool: Pool = getDbPool(),
): Promise<MetricDefinition[]> {
  const result = platform
    ? await pool.query<MetricDefinitionRow>(
        `SELECT ${METRIC_DEFINITION_COLUMNS}
         FROM metric_definitions
         WHERE platform = $1
         ORDER BY platform, metric_key, version`,
        [platform],
      )
    : await pool.query<MetricDefinitionRow>(
        `SELECT ${METRIC_DEFINITION_COLUMNS}
         FROM metric_definitions
         ORDER BY platform, metric_key, version`,
      );

  return result.rows.map(mapMetricDefinition);
}

export async function loadMetricDefinitionByKey(
  platform: MetricPlatform,
  key: string,
  version: number,
  pool: Pool = getDbPool(),
): Promise<MetricDefinition | null> {
  const result = await pool.query<MetricDefinitionRow>(
    `SELECT ${METRIC_DEFINITION_COLUMNS}
     FROM metric_definitions
     WHERE platform = $1 AND metric_key = $2 AND version = $3
     LIMIT 1`,
    [platform, key, version],
  );

  const row = result.rows[0];
  return row ? mapMetricDefinition(row) : null;
}
