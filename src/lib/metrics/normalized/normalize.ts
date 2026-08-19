import type { MetricObservation } from "@/lib/metrics/observations/contract";
import {
  validateNormalizedStatusValue,
  type NormalizedMetricInput,
} from "./contract";

/**
 * Pure deterministic transformation: identity normalization.
 *
 * Converts a validated MetricObservation into normalized storage input while
 * preserving:
 * - Content identity
 * - Metric definition identity
 * - Source observation provenance (sourceObservationId)
 * - Exact numeric string precision and null/status semantics
 * - Normalization versioning
 *
 * No database access inside this function.
 */
export function normalizeObservationIdentity(
  observation: MetricObservation,
  normalizationVersion = 1,
): NormalizedMetricInput {
  if (!observation.id) {
    throw new Error(
      "Cannot normalize an observation without a persisted source observation id.",
    );
  }

  if (normalizationVersion <= 0) {
    throw new Error(
      `Invalid normalization version: ${normalizationVersion}. Version must be a positive integer.`,
    );
  }

  if (
    !validateNormalizedStatusValue(observation.status, observation.numericValue)
  ) {
    throw new Error(
      `Invalid observation status/value combination: status '${observation.status}' with value '${observation.numericValue}'.`,
    );
  }

  return {
    contentId: observation.contentId,
    metricDefinitionId: observation.metricDefinitionId,
    sourceObservationId: observation.id,
    normalizationKind: "identity",
    normalizationVersion,
    targetAgeSeconds: null,
    status: observation.status,
    numericValue: observation.numericValue,
    calculatedAt: new Date(),
  };
}
