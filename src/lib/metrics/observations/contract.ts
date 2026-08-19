export type ObservationStatus =
  "available" | "not_available" | "permission_denied";

export type MetricObservationInput = {
  contentId: string;
  metricDefinitionId: string;
  observedAt: Date;
  contentAgeSeconds: number;
  status: ObservationStatus;
  /**
   * Deterministic decimal string representation of the numeric value (e.g. "1250", "0", "98.75").
   * Stored as string to preserve exact PostgreSQL NUMERIC precision without JavaScript floating-point corruption.
   * Must be non-null when status is 'available', and null otherwise.
   */
  numericValue: string | null;
  rawApiSnapshotId?: string | null;
};

export type MetricObservation = {
  id: string;
  contentId: string;
  metricDefinitionId: string;
  observedAt: Date;
  contentAgeSeconds: number;
  status: ObservationStatus;
  numericValue: string | null;
  rawApiSnapshotId: string | null;
  createdAt: Date;
};

const DECIMAL_REGEX = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;

/**
 * Pure validation rule enforcing DNA invariants:
 *   0 != null != not_available != permission_denied
 *
 * - 'available': numericValue must be a valid decimal string (e.g. "0", "1250", "0.125").
 * - 'not_available': numericValue must be null.
 * - 'permission_denied': numericValue must be null.
 */
export function validateObservationStatusValue(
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
