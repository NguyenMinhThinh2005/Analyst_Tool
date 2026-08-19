import { createHash } from "node:crypto";
import type { JsonValue } from "./contract";

export function canonicalizeJson(value: JsonValue): string {
  if (value === null || typeof value === "boolean") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new Error("Raw snapshot payload numbers must be finite.");
    }
    return JSON.stringify(value);
  }
  if (typeof value === "string") return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map(canonicalizeJson).join(",")}]`;
  }

  const entries = Object.keys(value)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalizeJson(value[key])}`);
  return `{${entries.join(",")}}`;
}

export function computeRawPayloadChecksum(payload: JsonValue): string {
  return createHash("sha256")
    .update(canonicalizeJson(payload), "utf8")
    .digest("hex");
}
