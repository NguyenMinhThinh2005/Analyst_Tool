import type { MetricPlatform } from "@/lib/metrics/registry";

export type JsonValue =
  null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

export type RawApiSnapshotInput = {
  workspaceId: string;
  platform: MetricPlatform;
  sourceOperation: string;
  externalResourceId: string | null;
  payload: JsonValue;
  fetchedAt: Date;
  payloadSchemaVersion?: number;
};

export type RawApiSnapshot = {
  id: string;
  workspaceId: string;
  platform: MetricPlatform;
  sourceOperation: string;
  externalResourceId: string | null;
  payload: JsonValue;
  fetchedAt: Date;
  checksum: string;
  payloadSchemaVersion: number;
  createdAt: Date;
};

export function isJsonValue(value: unknown): value is JsonValue {
  if (
    value === null ||
    typeof value === "boolean" ||
    typeof value === "string"
  ) {
    return true;
  }
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(isJsonValue);
  if (typeof value !== "object") return false;
  return Object.values(value).every(isJsonValue);
}
