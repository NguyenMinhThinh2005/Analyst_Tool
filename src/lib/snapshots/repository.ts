import "server-only";
import type { Pool } from "pg";
import { getDbPool } from "@/lib/db";
import type { MetricPlatform } from "@/lib/metrics/registry";
import { computeRawPayloadChecksum } from "./checksum";
import {
  isJsonValue,
  type RawApiSnapshot,
  type RawApiSnapshotInput,
} from "./contract";

const RAW_API_SNAPSHOT_COLUMNS = `
  id,
  workspace_id,
  platform,
  source_operation,
  external_resource_id,
  payload,
  fetched_at,
  checksum,
  payload_schema_version,
  created_at
`;

type RawApiSnapshotRow = {
  id: string;
  workspace_id: string;
  platform: string;
  source_operation: string;
  external_resource_id: string | null;
  payload: unknown;
  fetched_at: Date;
  checksum: string;
  payload_schema_version: number;
  created_at: Date;
};

export type ListRawApiSnapshotsOptions = {
  workspaceId: string;
  platform?: MetricPlatform;
  externalResourceId?: string;
};

function parsePlatform(value: string): MetricPlatform {
  if (value === "youtube" || value === "facebook" || value === "tiktok") {
    return value;
  }
  throw new Error(`Invalid raw snapshot platform in database: ${value}`);
}

function mapRawApiSnapshot(row: RawApiSnapshotRow): RawApiSnapshot {
  if (!isJsonValue(row.payload)) {
    throw new Error(`Invalid JSON payload for raw snapshot: ${row.id}`);
  }

  return {
    id: row.id,
    workspaceId: row.workspace_id,
    platform: parsePlatform(row.platform),
    sourceOperation: row.source_operation,
    externalResourceId: row.external_resource_id,
    payload: row.payload,
    fetchedAt: row.fetched_at,
    checksum: row.checksum,
    payloadSchemaVersion: row.payload_schema_version,
    createdAt: row.created_at,
  };
}

export async function insertRawApiSnapshot(
  input: RawApiSnapshotInput,
  pool: Pool = getDbPool(),
): Promise<RawApiSnapshot> {
  const checksum = computeRawPayloadChecksum(input.payload);
  const result = await pool.query<RawApiSnapshotRow>(
    `INSERT INTO raw_api_snapshots (
       workspace_id,
       platform,
       source_operation,
       external_resource_id,
       payload,
       fetched_at,
       checksum,
       payload_schema_version
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING ${RAW_API_SNAPSHOT_COLUMNS}`,
    [
      input.workspaceId,
      input.platform,
      input.sourceOperation,
      input.externalResourceId,
      input.payload,
      input.fetchedAt,
      checksum,
      input.payloadSchemaVersion ?? 1,
    ],
  );

  const row = result.rows[0];
  if (!row) throw new Error("Raw snapshot insert returned no row.");
  return mapRawApiSnapshot(row);
}

export async function listRawApiSnapshots(
  options: ListRawApiSnapshotsOptions,
  pool: Pool = getDbPool(),
): Promise<RawApiSnapshot[]> {
  const conditions = ["workspace_id = $1"];
  const values: unknown[] = [options.workspaceId];

  if (options.platform) {
    values.push(options.platform);
    conditions.push(`platform = $${values.length}`);
  }
  if (options.externalResourceId) {
    values.push(options.externalResourceId);
    conditions.push(`external_resource_id = $${values.length}`);
  }

  const result = await pool.query<RawApiSnapshotRow>(
    `SELECT ${RAW_API_SNAPSHOT_COLUMNS}
     FROM raw_api_snapshots
     WHERE ${conditions.join(" AND ")}
     ORDER BY fetched_at, created_at, id`,
    values,
  );

  return result.rows.map(mapRawApiSnapshot);
}
