import type { ObservationStatus } from "@/lib/metrics/observations/contract";

export type { ObservationStatus };

// ---------------------------------------------------------------------------
// Canonical Age Checkpoints (seconds)
// 1h (3,600), 6h (21,600), 24h (86,400), 72h (259,200), 7d (604,800), 28d (2,419,200)
// Centralized definition per DNA requirements.
// ---------------------------------------------------------------------------

export const CANONICAL_AGE_CHECKPOINTS = [
  3600, // 1 hour
  21600, // 6 hours
  86400, // 24 hours (1 day)
  259200, // 72 hours (3 days)
  604800, // 7 days (1 week)
  2419200, // 28 days (4 weeks)
] as const;

export type CanonicalAgeCheckpoint = (typeof CANONICAL_AGE_CHECKPOINTS)[number];

/**
 * Descriptive helper returning the largest completed canonical checkpoint
 * for a given content age in seconds, or null if the content is less than 1 hour old.
 *
 * NOTE: This is descriptive metadata only. No interpolation or cohort inference
 * is performed here.
 */
export function resolveAgeCheckpoint(
  contentAgeSeconds: number,
): CanonicalAgeCheckpoint | null {
  if (contentAgeSeconds < 0) {
    throw new Error("Content age cannot be negative.");
  }
  let matched: CanonicalAgeCheckpoint | null = null;
  for (const checkpoint of CANONICAL_AGE_CHECKPOINTS) {
    if (contentAgeSeconds >= checkpoint) {
      matched = checkpoint;
    } else {
      break;
    }
  }
  return matched;
}

// ---------------------------------------------------------------------------
// Normalized Metric Types
// ---------------------------------------------------------------------------

export type NormalizationKind = "identity";

export type NormalizedMetricInput = {
  contentId: string;
  metricDefinitionId: string;
  sourceObservationId: string;
  normalizationKind: NormalizationKind;
  normalizationVersion: number;
  targetAgeSeconds?: number | null;
  status: ObservationStatus;
  /**
   * Deterministic decimal string (e.g. "1250", "0", "0.125").
   * Null if and only if status is 'not_available' or 'permission_denied'.
   */
  numericValue: string | null;
  calculatedAt?: Date;
};

export type NormalizedMetric = {
  id: string;
  contentId: string;
  metricDefinitionId: string;
  sourceObservationId: string;
  normalizationKind: NormalizationKind;
  normalizationVersion: number;
  targetAgeSeconds: number | null;
  status: ObservationStatus;
  numericValue: string | null;
  calculatedAt: Date;
  createdAt: Date;
};

const DECIMAL_REGEX = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;

/**
 * Pure validation rule enforcing DNA invariants for normalized metrics:
 *   0 != null != not_available != permission_denied
 *
 * - 'available': numericValue must be a valid decimal string.
 * - 'not_available': numericValue must be null.
 * - 'permission_denied': numericValue must be null.
 */
export function validateNormalizedStatusValue(
  status: ObservationStatus,
  numericValue: string | null,
): boolean {
  if (status === "available") {
    return (
      numericValue !== null &&
      typeof numericValue === "string" &&
      DECIMAL_REGEX.test(numericValue)
    );
  }
  if (status === "not_available" || status === "permission_denied") {
    return numericValue === null;
  }
  return false;
}
